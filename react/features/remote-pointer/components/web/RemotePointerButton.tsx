import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';

import { translate } from '../../../base/i18n/functions';
import { IconPointer, IconPointerOff } from '../../../base/icons/svg';
import ContextMenuItem from '../../../base/ui/components/web/ContextMenuItem';

import { REMOTE_POINTER_BUTTON_STATES } from '../../constants';

interface IProps extends WithTranslation {
    /**
     * Callback to execute when the button is clicked.
     */
    onClick: () => void;

    /**
     * The ID of the participant.
     */
    participantID: string;

    /**
     * The current state of remote pointer.
     */
    remotePointerState: number;
}

/**
 * Remote pointer button component for participant context menu.
 */
class RemotePointerButton extends Component<IProps> {
    constructor(props: IProps) {
        super(props);

        this._onClick = this._onClick.bind(this);
    }

    /**
     * Implements React's {@link Component#render()}.
     */
    override render() {
        const { remotePointerState, t } = this.props;

        if (remotePointerState === REMOTE_POINTER_BUTTON_STATES.NOT_AVAILABLE) {
            return null;
        }

        const isActive = remotePointerState === REMOTE_POINTER_BUTTON_STATES.ACTIVE;
        const icon = isActive ? IconPointerOff : IconPointer;
        const text = isActive ? 'remotePointer.stop' : 'remotePointer.start';

        return (
            <ContextMenuItem
                accessibilityLabel={t(text)}
                icon={icon}
                onClick={this._onClick}
                text={t(text)}
            />
        );
    }

    /**
     * Handles button click.
     */
    _onClick() {
        this.props.onClick();
    }
}

export default translate(RemotePointerButton);
