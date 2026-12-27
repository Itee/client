/* eslint-env browser */

import { DefaultLogger as TLogger } from '@itee/core'
import { Keys }                     from '../cores/TConstants.js'

/**
 * @class
 * @classdesc KeyboardController allow single source of thruth for keyboard state checking (based on Lee Stemkoski work).
 * See KeyboardController.k object data below for names of keys whose state can be polled
 *
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 * @example {@lang javascript}
 * // (1) create a global variable:
 * var keyboard = new KeyboardController();
 *
 * // (2) during main loop:
 * keyboard.update();
 *
 * // (3) check state of keys:
 * keyboard.down("A")    -- true for one update cycle after key is pressed
 * keyboard.pressed("A") -- true as long as key is being pressed
 * keyboard.up("A")      -- true for one update cycle after key is released
 */
class KeyboardController {

    /**
     *
     * @param parameters
     */
    // eslint-disable-next-line no-unused-vars
    constructor( parameters = {} ) {

        //         const _parameters = {
        //             ...{},
        //             ...parameters
        //         }

        // bind keyEvents
        document.addEventListener( 'keydown', KeyboardController.onKeyDown, false )
        document.addEventListener( 'keyup', KeyboardController.onKeyUp, false )

    }
    /**
     *
     * @param keyCode
     * @return {string}
     */
    static keyName( keyCode ) {
        return ( KeyboardController.k[ keyCode ] !== null ) ?
               KeyboardController.k[ keyCode ] :
               String.fromCharCode( keyCode )
    }
    /**
     *
     * @param event
     */
    static onKeyUp( event ) {
        var key = KeyboardController.keyName( event.keyCode )
        if ( KeyboardController.status[ key ] ) {
            KeyboardController.status[ key ].pressed = false
        }
    }
    /**
     *
     * @param event
     */
    static onKeyDown( event ) {
        var key = KeyboardController.keyName( event.keyCode )
        if ( !KeyboardController.status[ key ] ) {
            KeyboardController.status[ key ] = {
                down:              false,
                pressed:           false,
                up:                false,
                updatedPreviously: false
            }
        }
    }
    /**
     *
     */
    update() {
        for ( var key in KeyboardController.status ) {
            // insure that every keypress has "down" status exactly once
            if ( !KeyboardController.status[ key ].updatedPreviously ) {
                KeyboardController.status[ key ].down              = true
                KeyboardController.status[ key ].pressed           = true
                KeyboardController.status[ key ].updatedPreviously = true
            } else { // updated previously
                KeyboardController.status[ key ].down = false
            }

            // key has been flagged as "up" since last update
            if ( KeyboardController.status[ key ].up ) {
                delete KeyboardController.status[ key ]
                continue // move on to next key
            }

            if ( !KeyboardController.status[ key ].pressed ) // key released
            {
                KeyboardController.status[ key ].up = true
            }
        }
    }

    /**
     *
     * @param keyName
     * @return {*}
     */
    down( keyName ) {
        return ( KeyboardController.status[ keyName ] && KeyboardController.status[ keyName ].down )
    }

    /**
     *
     * @param keyName
     * @return {*|pressed|boolean}
     */
    pressed( keyName ) {
        return ( KeyboardController.status[ keyName ] && KeyboardController.status[ keyName ].pressed )
    }

    /**
     *
     * @param keyName
     * @return {*}
     */
    up( keyName ) {
        return ( KeyboardController.status[ keyName ] && KeyboardController.status[ keyName ].up )
    }

    /**
     *
     */
    debug() {
        var list = 'Keys active: '
        for ( var arg in KeyboardController.status ) {
            list += ' ' + arg
        }
        TLogger.log( list )
    }

}

/**
 *
 * @type {Keys}
 */
KeyboardController.k = Keys

/**
 *
 * @type {{}}
 */
KeyboardController.status = {}

export { KeyboardController }
