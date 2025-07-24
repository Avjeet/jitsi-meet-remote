import React from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from 'tss-react/mui';

import { IReduxState } from '../../../app/types';

const useStyles = makeStyles()(theme => ({
    pointerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 1000
    },
    pointer: {
        position: 'absolute',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: theme.palette.warning01,
        border: `2px solid ${theme.palette.text01}`,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
        transform: 'translate(-50%, -50%)',
        transition: 'all 0.1s ease-out',
        '&::after': {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: theme.palette.text01,
            transform: 'translate(-50%, -50%)'
        }
    }
}));

/**
 * Component that displays a pointer overlay for remote pointer functionality.
 */
const PointerOverlay: React.FC = () => {
    const { classes } = useStyles();
    const { visible, x, y } = useSelector((state: IReduxState) => state['features/remote-pointer'].pointer);

    if (!visible) {
        return null;
    }

    return (
        <div className={classes.pointerOverlay}>
            <div
                className={classes.pointer}
                style={{
                    left: `${x * 100}%`,
                    top: `${y * 100}%`
                }}
            />
        </div>
    );
};

export default PointerOverlay;
