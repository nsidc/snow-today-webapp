import PluggableMap from 'ol/PluggableMap';
import TileLayer from 'ol/layer/WebGLTile';
import GeoTIFF from 'ol/source/GeoTIFF';

import _memoize from 'lodash/memoize';

import {historicSspDataUrl, sspDataUrl} from '@src/constants/dataServer';
import {colorStyleFromVariableObject, IStyleVariables} from '@src/util/colormap';
import {IRichSuperRegionVariable} from '@src/types/query/variables';
import { ITileIdentifier, TileSubType } from '@src/types/layout';

import { getDefaultStore } from 'jotai';
import { selectedMapDateAtomFamily } from '@src/state/client/selectedMapDate';
import { formatDateYMD } from '../date';
import { selectedSatelliteVariableAtomFamily } from '@src/state/client/derived/selectedSatelliteVariable';

const store = getDefaultStore();

const geoTiffSourceDefaults = {
  // DO NOT smooth edges of pixels:
  interpolate: false,
  // DO NOT normalize values to range (0,1). We want the raw values:
  normalize: false,
}
const styleVariables: IStyleVariables = {
  color: [],
}


const sourceFromVariableObject = (varObj: IRichSuperRegionVariable, currentDate?: Date): GeoTIFF => {
  const cogPath = varObj.geotiffRelativePath;
  let url = `${sspDataUrl}/${cogPath}`;
  if (varObj.historicDataValueRange && currentDate) {
    const dateStr = formatDateYMD(currentDate);
    url = `${historicSspDataUrl}/${dateStr}/${cogPath}`;
  }

  return new GeoTIFF({
    ...geoTiffSourceDefaults,
    sources: [
      {
        url: url,
      },
    ],
  });
}


export const notProcessedLayer = _memoize((mapId: string): TileLayer => (
  new TileLayer({
    source: new GeoTIFF({
      ...geoTiffSourceDefaults,
      sources: [
        {
          // FIXME: Replace hardcode. This comes from a variable object now.
          url: `${sspDataUrl}/regions/cogs/26000_notprocessed.tif`,
          // url: 'https://nsidc.org/api/snow-today/cogs/notprocessed.tif',
        },
      ],
    }),
    visible: false,
    zIndex: 98,
    // WebGL tiles don't support `setStyle`, so you have to use variables like so
    style: {
      color: ['var', 'color'],
      // @ts-ignore: TS2322
      variables: styleVariables,
    },
  })
));

export const toggleNotProcessedLayer = (
  mapId: string,
  notProcessedLayerEnabled: boolean,
  notProcessedVariableObject: IRichSuperRegionVariable,
): void => {
  const layer = notProcessedLayer(mapId);

  const newSource = sourceFromVariableObject(notProcessedVariableObject, undefined);
  const newColorStyle = colorStyleFromVariableObject(notProcessedVariableObject, false);

  layer.setVisible(notProcessedLayerEnabled);
  layer.setSource(newSource);
  layer.setStyle({color: newColorStyle});
};



export const rasterLayer = _memoize((mapId: string): TileLayer => (
  new TileLayer({
    source: undefined,
    visible: true,
    zIndex: 97,
    // WebGL tiles don't support `setStyle`, so you have to use variables like so
    style: {
      color: ['var', 'color'],
      // @ts-ignore: TS2322
      variables: styleVariables,
    },
  })
));


export const changeRasterVariable = (
  mapId: string,
  mapTileIdentifier: ITileIdentifier,
  mapSubType: TileSubType,
  rasterVariableObject: IRichSuperRegionVariable,
  openLayersMap: PluggableMap,
): void => {
  const layer = rasterLayer(mapId);
  const currentDate = store.get(selectedMapDateAtomFamily(mapTileIdentifier));
  const newSource = sourceFromVariableObject(rasterVariableObject, currentDate);
  const newColorStyle = colorStyleFromVariableObject(rasterVariableObject, mapSubType === 'interactive');

  layer.setSource(newSource);
  layer.setStyle({color: newColorStyle});
}


export const changeRasterDate = async (
  mapId: string,
  mapTileIdentifier: ITileIdentifier,
  newDate: Date | undefined,
  openLayersMap: PluggableMap,
): Promise<void> => {
  try {
    const layer = rasterLayer(mapId);
    const currentVariable = await store.get(selectedSatelliteVariableAtomFamily(mapTileIdentifier));

    if (currentVariable === undefined) {
      return;
    }

    const newSource = sourceFromVariableObject(currentVariable, newDate);
    layer.setSource(newSource);
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }

    const message = error instanceof Error ? error.message : String(error);
    console.error(
      `[changeRasterDate] could not update raster for ${mapTileIdentifier.row}, ${mapTileIdentifier.col} (${formatDateYMD(newDate, true)}): ${message}`,
      error,
    );
  }
}
