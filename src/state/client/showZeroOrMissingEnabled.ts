import {atom} from 'jotai';


export const showZeroOrMissingEnabledAtom = atom<boolean>(false);
showZeroOrMissingEnabledAtom.debugLabel = 'showZeroOrMissingEnabledAtom';
