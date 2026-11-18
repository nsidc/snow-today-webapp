import React, {Suspense} from 'react';
import {ErrorBoundary} from 'react-error-boundary';
import {useAtomValue} from 'jotai';

import '@src/style/card.css';
import '@src/style/Tile.css';
import {CITATION} from '@src/constants/citation';
import {ErrorFallbackTileComponent} from '@src/components/common/ErrorFallback';
import {ITileIdentifier} from '@src/types/layout';
import {selectedSatelliteVariableIdAtomFamily} from '@src/state/client/selectedSatelliteVariableId';
import {selectedTileSubTypeAtomFamily, selectedTileTypeAtomFamily} from '@src/state/client/selectedTileType';
import {selectedSatelliteVariableAtomFamily} from '@src/state/client/derived/selectedSatelliteVariable';
import {selectedRegionAtom} from '@src/state/client/derived/selectedRegion';
import LoadingIcon from '@src/components/common/LoadingIcon';
import LinePlot from './LinePlot';
import SlippyMap from './SlippyMap';
import { selectedMapDateAtomFamily } from '@src/state/client/selectedMapDate';
import { formatDateYMD } from '@src/util/date';


type ITileProps = ITileIdentifier & {style: React.CSSProperties};
const Tile: React.FC<ITileProps> = (props) => {
  const tileIdentifier: ITileIdentifier = {row: props.row, col: props.col}
  // TODO: Pass in tile-specific vars as props??
  const selectedSatelliteVariableId = useAtomValue(
    selectedSatelliteVariableIdAtomFamily(tileIdentifier),
  );
  const selectedSatelliteVariable = useAtomValue(
    selectedSatelliteVariableAtomFamily(tileIdentifier)
  );
  const selectedMapDate = useAtomValue(
    selectedMapDateAtomFamily(tileIdentifier),
  )
  const selectedTileType = useAtomValue(
    selectedTileTypeAtomFamily(tileIdentifier)
  );
  const selectedTileSubType = useAtomValue(
    selectedTileSubTypeAtomFamily(tileIdentifier)
  );
  const selectedRegion = useAtomValue(selectedRegionAtom);
  
  // NOTE: Hoisted these checks out of the visualization components so they
  // don't have to worry about undefined. 
  if (
    selectedRegion === undefined
    || selectedSatelliteVariableId === undefined
    || selectedSatelliteVariable === undefined
  ) {
    return (<LoadingIcon size={200} />);
  }


  let content: JSX.Element;
  let asofFor = 'as of';
  let dateStr = selectedSatelliteVariable.lastDateWithData;
  if (selectedTileType === 'plot') {
    content = (
      <LinePlot
        selectedSatelliteVariableId={selectedSatelliteVariableId}
        selectedSatelliteVariable={selectedSatelliteVariable}
        selectedRegion={selectedRegion}
        plotSubType={selectedTileSubType}
      />
    );
  } else if (selectedTileType === 'map') {
    content = (
      <SlippyMap
        selectedSatelliteVariableId={selectedSatelliteVariableId}
        selectedSatelliteVariable={selectedSatelliteVariable}
        selectedMapDate={selectedMapDate}
        selectedRegion={selectedRegion}
        mapSubType={selectedTileSubType}
        mapTileIdentifier={tileIdentifier}
      />
    );
    if (selectedMapDate !== undefined) {
      asofFor = 'for';
      dateStr = formatDateYMD(selectedMapDate, true);
    }
  } else {
    throw new Error('This can not happen!');
  }

  // FIXME: Obviously, remove paragraph below after restoring error boundaries
  return (
    <div className={'Tile snow-today-card'} style={props.style}>
      <ErrorBoundary
        FallbackComponent={ErrorFallbackTileComponent}
        resetKeys={[selectedTileType, selectedRegion, selectedSatelliteVariableId]}
      >
        <div className='tile-title'>
          <h1><b>{selectedTileType === "map" ? selectedSatelliteVariable.longName : selectedSatelliteVariable.longNamePlot}</b></h1>
          {/* <h2><b>{selectedRegion.longName}</b> as of <b>{selectedSatelliteVariable.lastDateWithData}</b></h2> */}
          <h2><b>{selectedRegion.longName}</b> {asofFor} <b>{dateStr}</b></h2>
          {selectedTileType === 'plot' && <h3>
            Climatology calculated over{' '}
            <b>{selectedSatelliteVariable.historicWaterYearRange[0]}</b>
            {' '}to{' '}
            <b>{selectedSatelliteVariable.historicWaterYearRange[1]}</b>
          </h3>}
        </div>

        <Suspense fallback={<LoadingIcon size={200} />}>
          {content}
        </Suspense>

        <div className='tile-citation'>
          {CITATION}
          <br/>
          {`Data source: ${selectedSatelliteVariable.sensor}/${selectedSatelliteVariable.platform}/${selectedSatelliteVariable.algorithm}`}
        </div>
      </ErrorBoundary>
    </div>
  );
}

export default Tile; 
