/**
 * Characterization tests for the WebAPI messages classes.
 *
 * These tests freeze the CURRENT observable behavior of the classes,
 * including known defects, so regressions are detected. Defects are marked
 * with a "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { WebAPIMessage }         from '../../sources/webapis/messages/WebAPIMessage.js'
import { WebAPIMessageData }     from '../../sources/webapis/messages/WebAPIMessageData.js'
import { WebAPIMessageError }    from '../../sources/webapis/messages/WebAPIMessageError.js'
import { WebAPIMessageEvent }    from '../../sources/webapis/messages/WebAPIMessageEvent.js'
import { WebAPIMessageProgress } from '../../sources/webapis/messages/WebAPIMessageProgress.js'
import { WebAPIMessageReady }    from '../../sources/webapis/messages/WebAPIMessageReady.js'
import { WebAPIMessageRequest }  from '../../sources/webapis/messages/WebAPIMessageRequest.js'
import { WebAPIMessageResponse } from '../../sources/webapis/messages/WebAPIMessageResponse.js'
import * as messagesBarrel       from '../../sources/webapis/messages/_messages.js'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

describe( 'webapisMessagesUnits', function () {

	describe( 'WebAPIMessage', function () {

		it( 'exposes the static marker', function () {

			expect( WebAPIMessage.isWebAPIMessage ).to.equal( true )

		} )

		it( 'generates a unique uuid id', function () {

			const message = new WebAPIMessage( '_test' )

			expect( message.id ).to.match( UUID_REGEX )
			expect( new WebAPIMessage( '_test' ).id ).to.not.equal( message.id )

		} )

		it( 'stores the type', function () {

			const message = new WebAPIMessage( '_test' )

			expect( message.type ).to.equal( '_test' )

		} )

		it( 'rejects non string types with the misleading null or undefined message', function () {

			// BUG: the ReferenceError message says "null or undefined" but the
			// check is isNotString, so any non string value triggers it
			expect( () => new WebAPIMessage( null ) ).to.throw( ReferenceError, 'WebAPIMessage type cannot be null or undefined !' )
			expect( () => new WebAPIMessage( 42 ) ).to.throw( ReferenceError, 'WebAPIMessage type cannot be null or undefined !' )

		} )

		it( 'rejects empty string types', function () {

			expect( () => new WebAPIMessage( '' ) ).to.throw( TypeError, 'WebAPIMessage type cannot be an empty string !' )

		} )

		it( 'serializes to id and type', function () {

			const message = new WebAPIMessage( '_test' )

			expect( message.toJSON() ).to.deep.equal( { id: message.id, type: '_test' } )

		} )

	} )

	describe( 'WebAPIMessageEvent', function () {

		it( 'uses the _event type and exposes the static marker', function () {

			const message = new WebAPIMessageEvent( 'click', {} )

			expect( message.type ).to.equal( '_event' )
			expect( WebAPIMessageEvent.isWebAPIMessageEvent ).to.equal( true )
			expect( message ).to.be.an.instanceof( WebAPIMessage )

		} )

		it( 'stringifies object data but keeps primitives as is', function () {

			const objectMessage = new WebAPIMessageEvent( 'click', { x: 1 } )
			const stringMessage = new WebAPIMessageEvent( 'say', 'hello' )

			expect( objectMessage.toJSON().data ).to.equal( '{"x":1}' )
			expect( stringMessage.toJSON().data ).to.equal( 'hello' )

		} )

		it( 'passes null data through because Object(null) does not throw', function () {

			// Object( null ) returns an empty object instead of throwing, the
			// isPlainObject comparison fails and null data is kept as is
			const message = new WebAPIMessageEvent( 'click', null )

			expect( message.toJSON().data ).to.equal( null )

		} )

		it( 'is missing from the messages barrel', function () {

			// BUG: _messages.js does not re-export WebAPIMessageEvent
			expect( messagesBarrel.WebAPIMessageEvent ).to.equal( undefined )

		} )

	} )

	describe( 'WebAPIMessageRequest', function () {

		it( 'uses the _request type with default empty parameters', function () {

			const message = new WebAPIMessageRequest( 'load' )

			expect( message.type ).to.equal( '_request' )
			expect( message.method ).to.equal( 'load' )
			expect( message.parameters ).to.deep.equal( [] )

		} )

		it( 'rejects undefined or null methods with a ReferenceError', function () {

			expect( () => new WebAPIMessageRequest( undefined ) ).to.throw( ReferenceError, 'Expect a string that represent a api method name, but got undefined or null value.' )
			expect( () => new WebAPIMessageRequest( null ) ).to.throw( ReferenceError, 'Expect a string that represent a api method name, but got undefined or null value.' )

		} )

		it( 'rejects non string methods with a TypeError carrying the typeof', function () {

			expect( () => new WebAPIMessageRequest( 42 ) ).to.throw( TypeError, "Expect a string that represent a api method name, but got value of 'number' type" )

		} )

		it( 'rejects empty or blank methods', function () {

			expect( () => new WebAPIMessageRequest( '' ) ).to.throw( TypeError, 'Expect a string that represent a api method name, but got empty or blank string.' )
			expect( () => new WebAPIMessageRequest( '   ' ) ).to.throw( TypeError, 'Expect a string that represent a api method name, but got empty or blank string.' )

		} )

		it( 'rejects non array parameters', function () {

			expect( () => new WebAPIMessageRequest( 'load', 'nope' ) ).to.throw( TypeError, "Expect an array of parameters, but got value of 'string' type" )

		} )

		it( 'serializes to id, type, method and parameters', function () {

			const message = new WebAPIMessageRequest( 'load', [ 1 ] )

			expect( message.toJSON() ).to.deep.equal( { id: message.id, type: '_request', method: 'load', parameters: [ 1 ] } )

		} )

	} )

	describe( 'WebAPIMessageProgress', function () {

		it( 'uses the _progress type with zeroed defaults', function () {

			const message = new WebAPIMessageProgress()

			expect( message.type ).to.equal( '_progress' )
			expect( message.loaded ).to.equal( 0 )
			expect( message.total ).to.equal( 0 )
			expect( message.lengthComputable ).to.equal( false )

		} )

		it( 'becomes length computable with a positive total and a non negative loaded', function () {

			const message = new WebAPIMessageProgress( 5, 10 )

			expect( message.lengthComputable ).to.equal( true )

		} )

		it( 'stays not computable with a zero or unsafe total or a negative loaded', function () {

			expect( new WebAPIMessageProgress( 5, 0 ).lengthComputable ).to.equal( false )
			expect( new WebAPIMessageProgress( 5, Number.MAX_SAFE_INTEGER ).lengthComputable ).to.equal( false )
			expect( new WebAPIMessageProgress( -1, 10 ).lengthComputable ).to.equal( false )

		} )

		it( 'serializes to id, type, lengthComputable, loaded and total', function () {

			const message = new WebAPIMessageProgress( 5, 10 )

			expect( message.toJSON() ).to.deep.equal( {
				id:               message.id,
				type:             '_progress',
				lengthComputable: true,
				loaded:           5,
				total:            10
			} )

		} )

	} )

	describe( 'WebAPIMessageReady', function () {

		it( 'uses the _ready type with isBind defaulting to false', function () {

			const message = new WebAPIMessageReady()

			expect( message.type ).to.equal( '_ready' )
			expect( message.isBind ).to.equal( false )

		} )

		it( 'accepts an isBind override through the parameters object', function () {

			const message = new WebAPIMessageReady( { isBind: true } )

			expect( message.isBind ).to.equal( true )

		} )

		it( 'rejects undefined or null isBind with a ReferenceError', function () {

			expect( () => new WebAPIMessageReady( { isBind: null } ) ).to.throw( ReferenceError, 'WebAPIMessageReady isBind cannot be null or undefined ! Expect a boolean value.' )

		} )

		it( 'rejects non boolean isBind with a TypeError', function () {

			expect( () => new WebAPIMessageReady( { isBind: 'true' } ) ).to.throw( TypeError, 'WebAPIMessageReady isBind expect a boolean value.' )

		} )

		it( 'serializes to id, type and isBind', function () {

			const message = new WebAPIMessageReady( { isBind: true } )

			expect( message.toJSON() ).to.deep.equal( { id: message.id, type: '_ready', isBind: true } )

		} )

	} )

	describe( 'WebAPIMessageResponse', function () {

		it( 'uses the _response type', function () {

			const message = new WebAPIMessageResponse( 'req', 'res' )

			expect( message.type ).to.equal( '_response' )
			expect( message.request ).to.equal( 'req' )
			expect( message.result ).to.equal( 'res' )

		} )

		it( 'exposes the static marker under the misspelled isWebApiMessageResponse name', function () {

			// BUG: the static is misspelled with a lowercase p
			expect( WebAPIMessageResponse.isWebApiMessageResponse ).to.equal( true )
			expect( WebAPIMessageResponse.isWebAPIMessageResponse ).to.equal( undefined )

		} )

		it( 'silently ignores null and undefined requests leaving them unset', function () {

			// BUG: the setter returns early instead of throwing
			const message = new WebAPIMessageResponse( null, 'res' )

			expect( message.request ).to.equal( undefined )

		} )

		it( 'serializes to id, type, request and result', function () {

			const message = new WebAPIMessageResponse( 'req', 'res' )

			expect( message.toJSON() ).to.deep.equal( { id: message.id, type: '_response', request: 'req', result: 'res' } )

		} )

	} )

	describe( 'WebAPIMessageError', function () {

		it( 'uses the _error type', function () {

			const message = new WebAPIMessageError( 'boom' )

			expect( message.type ).to.equal( '_error' )

		} )

		it( 'wraps strings into an UnknownError shape', function () {

			const message = new WebAPIMessageError( 'boom' )

			expect( message.error ).to.deep.equal( { name: 'UnknownError', message: 'boom' } )

		} )

		it( 'copies name, message and stack from Error instances', function () {

			const error = new Error( 'boom' )
			const message = new WebAPIMessageError( error )

			expect( message.error.name ).to.equal( 'Error' )
			expect( message.error.message ).to.equal( 'boom' )
			expect( message.error.stack ).to.be.a( 'string' )

		} )

		it( 'accepts error like objects exposing name, message or stack', function () {

			const message = new WebAPIMessageError( { name: 'CustomError' } )

			expect( message.error ).to.deep.equal( { name: 'CustomError', message: undefined, stack: undefined } )

		} )

		it( 'rejects plain objects, numbers and voids', function () {

			expect( () => new WebAPIMessageError( {} ) ).to.throw( TypeError, "Expect a string, or Error like. But got value of 'object' type" )
			expect( () => new WebAPIMessageError( 42 ) ).to.throw( TypeError, "Expect a string, or Error like. But got value of 'number' type" )
			expect( () => new WebAPIMessageError( undefined ) ).to.throw( ReferenceError, "Expect a string, or Error like. But got value of 'undefined' type" )

		} )

		it( 'exposes the isError helper', function () {

			expect( WebAPIMessageError.isError( new Error( 'x' ) ) ).to.equal( true )
			expect( WebAPIMessageError.isError( { name: 'x' } ) ).to.equal( true )
			expect( WebAPIMessageError.isError( {} ) ).to.equal( false )
			expect( WebAPIMessageError.isError( 'string' ) ).to.equal( false )

		} )

		it( 'serializes to id, type and error', function () {

			const message = new WebAPIMessageError( 'boom' )

			expect( message.toJSON() ).to.deep.equal( { id: message.id, type: '_error', error: { name: 'UnknownError', message: 'boom' } } )

		} )

	} )

	describe( 'WebAPIMessageData', function () {

		it( 'uses the _data type', function () {

			const message = new WebAPIMessageData( 42 )

			expect( message.type ).to.equal( '_data' )
			expect( message.data ).to.equal( 42 )

		} )

		it( 'stringifies object data but keeps primitives as is', function () {

			expect( new WebAPIMessageData( { x: 1 } ).toJSON().data ).to.equal( '{"x":1}' )
			expect( new WebAPIMessageData( 'hello' ).toJSON().data ).to.equal( 'hello' )

		} )

	} )

} )