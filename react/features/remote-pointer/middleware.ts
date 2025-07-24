import { ENDPOINT_MESSAGE_RECEIVED } from '../base/conference/actionTypes';
import { PARTICIPANT_LEFT } from '../base/participants/actionTypes';
import MiddlewareRegistry from '../base/redux/MiddlewareRegistry';

import { handleRemotePointerMessage, setPointerVisible, stopRemotePointer } from './actions';
import logger from './logger';

/**
 * Middleware for remote pointer feature.
 */
MiddlewareRegistry.register(store => next => action => {
    const { dispatch, getState } = store;

    switch (action.type) {
        case ENDPOINT_MESSAGE_RECEIVED: {
            const { participant, data } = action;
            
            logger.log('Endpoint message received:', {
                participantId: participant.getId(),
                dataName: data?.name,
                dataType: data?.type,
                isRemotePointer: data?.name === 'remote-pointer'
            });
            
            if (data?.name === 'remote-pointer') {
                logger.log('Processing remote pointer message from middleware');
                dispatch(handleRemotePointerMessage(participant.getId(), data));
            }
            break;
        }

        case PARTICIPANT_LEFT: {
            const state = getState();
            const { controlled } = state['features/remote-pointer'];
            
            logger.log('Participant left:', {
                leftParticipantId: action.participant.id,
                currentlyControlled: controlled,
                willStopRemotePointer: controlled === action.participant.id
            });
            
            if (controlled === action.participant.id) {
                logger.log('Stopping remote pointer due to controlled participant leaving');
                dispatch(stopRemotePointer());
            }
            break;
        }
    }

    return next(action);
});
