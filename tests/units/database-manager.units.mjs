/**
 * Characterization tests for the DatabaseManager class (deprecated).
 *
 * The scope is restricted to the constructor, the property setters, the
 * fluent setters and the static requestId getter. The request pipeline is
 * out of scope for these unit tests.
 *
 * These tests freeze the CURRENT observable behavior of the class, including
 * known defects, so regressions are detected. Defects are marked with a
 * "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { DatabaseManager } from '../../sources/managers/DatabaseManager.js'
import { ResponseType }    from '../../sources/cores/TConstants.js'
import { Store }           from '../../sources/cores/Store.js'
import { DefaultLogger, Logger } from '@itee/core'

describe( 'databaseManagerUnits', function () {

	describe( 'constructor', function () {

		it( 'applies the documented defaults', function () {

			const manager = new DatabaseManager()

			expect( manager.basePath ).to.equal( '/' )
			expect( manager.responseType ).to.equal( ResponseType.Json )
			expect( manager.bunchSize ).to.equal( 500 )
			expect( manager.requestAggregationTime ).to.equal( 200 )
			expect( manager.requestsConcurrency ).to.equal( 6 )
			expect( manager.logger ).to.equal( DefaultLogger )

		} )

		it( 'initializes the internal state', function () {

			const manager = new DatabaseManager()

			expect( manager._cache ).to.be.an.instanceof( Store )
			expect( manager._waitingQueue ).to.deep.equal( [] )
			expect( manager._aggregateQueue ).to.deep.equal( [] )
			expect( manager._requestQueue ).to.deep.equal( [] )
			expect( manager._processQueue ).to.deep.equal( [] )
			expect( manager._aggregationTimeoutId ).to.equal( null )
			expect( manager._idToRequest ).to.deep.equal( [] )

		} )

		it( 'overrides the defaults with the given parameters', function () {

			const manager = new DatabaseManager( { basePath: '/api', bunchSize: 10 } )

			expect( manager.basePath ).to.equal( '/api' )
			expect( manager.bunchSize ).to.equal( 10 )

		} )

	} )

	describe( 'basePath setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'rejects null, undefined, non strings, empty strings and blank strings', function () {

			expect( () => { manager.basePath = null } ).to.throw( TypeError, 'Base path cannot be null ! Expect a non empty string.' )
			expect( () => { manager.basePath = undefined } ).to.throw( TypeError, 'Base path cannot be undefined ! Expect a non empty string.' )
			expect( () => { manager.basePath = 42 } ).to.throw( TypeError, 'Base path cannot be an instance of Number ! Expect a non empty string.' )
			expect( () => { manager.basePath = '' } ).to.throw( TypeError, 'Base path cannot be empty ! Expect a non empty string.' )
			expect( () => { manager.basePath = '   ' } ).to.throw( TypeError, 'Base path cannot contain only whitespace ! Expect a non empty string.' )

		} )

		it( 'accepts a non empty string', function () {

			manager.basePath = '/api'

			expect( manager.basePath ).to.equal( '/api' )

		} )

	} )

	describe( 'responseType setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'rejects null with the Error variant and never reaches the dead TypeError branch', function () {

			// BUG: the second isNull check is unreachable dead code
			expect( () => { manager.responseType = null } ).to.throw( Error, 'DatabaseManager: responseType cannot be null !' )
			expect( () => { manager.responseType = undefined } ).to.throw( TypeError, 'Response type cannot be undefined ! Expect a non empty string.' )

		} )

		it( 'accepts any value because the instanceof check is commented out', function () {

			// BUG: any value, including 42, is accepted as a response type
			manager.responseType = 42

			expect( manager.responseType ).to.equal( 42 )

		} )

	} )

	describe( 'bunchSize setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'rejects null, undefined and non numbers', function () {

			expect( () => { manager.bunchSize = null } ).to.throw( TypeError, 'Bunch size cannot be null ! Expect a positive number.' )
			expect( () => { manager.bunchSize = undefined } ).to.throw( TypeError, 'Bunch size cannot be undefined ! Expect a positive number.' )
			expect( () => { manager.bunchSize = '10' } ).to.throw( TypeError, 'Bunch size cannot be an instance of String ! Expect a positive number.' )

		} )

		it( 'rejects negatives but accepts zero', function () {

			// BUG: isNumberPositive( 0 ) returns true because zero is treated
			// as zero positive, so the lower or equal to zero guard never fires
			manager.bunchSize = 0
			expect( manager.bunchSize ).to.equal( 0 )

			expect( () => { manager.bunchSize = -1 } ).to.throw( TypeError, 'Bunch size cannot be lower or equal to zero ! Expect a positive number.' )

		} )

		it( 'accepts a positive number', function () {

			manager.bunchSize = 1

			expect( manager.bunchSize ).to.equal( 1 )

		} )

	} )

	describe( 'requestAggregationTime setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'accepts zero despite the "lower or equal to zero" message', function () {

			// BUG: only isNumberNegative is checked, so zero slips through
			manager.requestAggregationTime = 0

			expect( manager.requestAggregationTime ).to.equal( 0 )

		} )

		it( 'rejects negatives, null and undefined', function () {

			expect( () => { manager.requestAggregationTime = -1 } ).to.throw( TypeError, 'Requests aggregation time cannot be lower or equal to zero ! Expect a positive number.' )
			expect( () => { manager.requestAggregationTime = null } ).to.throw( TypeError, 'Requests aggregation time cannot be null ! Expect a positive number.' )
			expect( () => { manager.requestAggregationTime = undefined } ).to.throw( TypeError, 'Requests aggregation time cannot be undefined ! Expect a positive number.' )

		} )

	} )

	describe( 'requestsConcurrency setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'rejects zero and negatives', function () {

			expect( () => { manager.requestsConcurrency = 0 } ).to.throw( TypeError, 'Minimum of simultaneous request cannot be lower or equal to zero ! Expect a positive number.' )
			expect( () => { manager.requestsConcurrency = -1 } ).to.throw( TypeError, 'Minimum of simultaneous request cannot be lower or equal to zero ! Expect a positive number.' )

		} )

		it( 'rejects null, undefined and non numbers', function () {

			expect( () => { manager.requestsConcurrency = null } ).to.throw( TypeError, 'Minimum of simultaneous request cannot be null ! Expect a positive number.' )
			expect( () => { manager.requestsConcurrency = undefined } ).to.throw( TypeError, 'Minimum of simultaneous request cannot be undefined ! Expect a positive number.' )
			expect( () => { manager.requestsConcurrency = '6' } ).to.throw( TypeError, 'Minimum of simultaneous request cannot be an instance of String ! Expect a positive number.' )

		} )

	} )

	describe( 'logger setter', function () {

		let manager

		beforeEach( function () {

			manager = new DatabaseManager()

		} )

		it( 'rejects null and undefined with the copy-pasted Progress manager wording', function () {

			// BUG: the message talks about a progress manager
			expect( () => { manager.logger = null } ).to.throw( TypeError, 'Progress manager cannot be null ! Expect an instance of TProgressManager.' )
			expect( () => { manager.logger = undefined } ).to.throw( TypeError, 'Progress manager cannot be undefined ! Expect an instance of TProgressManager.' )

		} )

		it( 'rejects anything that is not a Logger instance', function () {

			expect( () => { manager.logger = {} } ).to.throw( TypeError, 'Progress manager cannot be an instance of Object ! Expect an instance of TProgressManager.' )

		} )

		it( 'accepts a Logger instance', function () {

			const logger = new Logger()

			manager.logger = logger

			expect( manager.logger ).to.equal( logger )

		} )

	} )

	describe( 'fluent setters', function () {

		it( 'return the manager instance', function () {

			const manager = new DatabaseManager()

			expect( manager.setBasePath( '/api' ) ).to.equal( manager )
			expect( manager.basePath ).to.equal( '/api' )

			expect( manager.setResponseType( ResponseType.Blob ) ).to.equal( manager )
			expect( manager.responseType ).to.equal( ResponseType.Blob )

		} )

	} )

	describe( 'static requestId', function () {

		it( 'increments the module level counter on every access', function () {

			// BUG-ish: the getter mutates state on read
			const before = DatabaseManager._requestId

			expect( DatabaseManager.requestId ).to.equal( before + 1 )
			expect( DatabaseManager.requestId ).to.equal( before + 2 )

		} )

	} )

} )