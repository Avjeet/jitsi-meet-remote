import { AnyAction } from 'redux';

import ReducerRegistry from '../base/redux/ReducerRegistry';

import { 
    SET_REMOTE_POINTER_ACTIVE,
    SET_REMOTE_POINTER_CONTROLLED,
    SET_POINTER_VISIBLE,
    REMOTE_POINTER_START,
    REMOTE_POINTER_STOP
} from './actionTypes';

export interface IRemotePointerState {
    active: boolean;
    controlled?: string;
    pointer: {
        visible: boolean;
        x: number;
        y: number;
    };
}

const initialState: IRemotePointerState = {
    active: false,
    controlled: undefined,
    pointer: {
        visible: false,
        x: 0,
        y: 0
    }
};

/**
 * Reduces the Redux actions of the feature remote-pointer.
 */
export default ReducerRegistry.register(
    'features/remote-pointer',
    (state: IRemotePointerState = initialState, action: AnyAction): IRemotePointerState => {
       
        
        switch (action.type) {
        case REMOTE_POINTER_START:
            console.log('Processing REMOTE_POINTER_START action for participant:', action.participantId);
            return {
                ...state,
                active: true,
                controlled: action.participantId
            };

        case REMOTE_POINTER_STOP:
            console.log('Processing REMOTE_POINTER_STOP action');
            return {
                ...state,
                active: false,
                controlled: undefined
            };

        case SET_REMOTE_POINTER_ACTIVE:
            return {
                ...state,
                active: action.active
            };

        case SET_REMOTE_POINTER_CONTROLLED:
            return {
                ...state,
                controlled: action.controlled
            };

        case SET_POINTER_VISIBLE:
            return {
                ...state,
                pointer: {
                    visible: action.visible,
                    x: action.x || state.pointer.x,
                    y: action.y || state.pointer.y
                }
            };

        default:
            return state;
        }
    }
);
