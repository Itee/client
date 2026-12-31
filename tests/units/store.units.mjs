/**
 * Characterization tests for the Store class.
 *
 * These tests freeze the CURRENT observable behavior of the Store, including
 * known defects, so regressions are detected. Defects are marked with a
 * "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { Store } from '../../sources/cores/Store.js'

describe( 'storeUnits', function () {

	describe( 'constructor', function () {

		it( 'defaults to an empty collection with no override and no validators', function () {

			const store = new Store()

			expect( store.collection ).to.deep.equal( {} )
			expect( store.allowOverride ).to.equal( false )
			expect( store.keyValidators ).to.deep.equal( [] )
			expect( store.valueValidators ).to.deep.equal( [] )

		} )

		it( 'accepts an initial collection', function () {

			const store = new Store( { collection: { a: 1 } } )

			expect( store.get( 'a' ) ).to.equal( 1 )

		} )

	} )

	describe( 'collection setter', function () {

		it( 'throws on null, undefined and non object values', function () {

			const store = new Store()

			expect( () => { store.collection = null } ).to.throw( TypeError, 'Collection cannot be null' )
			expect( () => { store.collection = undefined } ).to.throw( TypeError, 'Collection cannot be undefined' )
			expect( () => { store.collection = 'str' } ).to.throw( TypeError, 'Collection cannot be an instance of String' )

		} )

	} )

	describe( 'allowOverride setter', function () {

		it( 'throws on non boolean values', function () {

			const store = new Store()

			expect( () => { store.allowOverride = null } ).to.throw( TypeError )
			expect( () => { store.allowOverride = 'true' } ).to.throw( TypeError )

		} )

	} )

	describe( 'validators setters', function () {

		it( 'keyValidators requires an array', function () {

			const store = new Store()

			expect( () => { store.keyValidators = null } ).to.throw( TypeError, 'Keys validators cannot be null' )
			expect( () => { store.keyValidators = 'nope' } ).to.throw( TypeError, 'Keys validators cannot be an instance of String' )

		} )

		it( 'valueValidators requires an array', function () {

			const store = new Store()

			expect( () => { store.valueValidators = null } ).to.throw( TypeError, 'Values validators cannot be null' )
			expect( () => { store.valueValidators = 42 } ).to.throw( TypeError, 'Values validators cannot be an instance of Number' )

		} )

	} )

	describe( 'add', function () {

		it( 'adds a key value pair and returns this', function () {

			const store = new Store()
			const result = store.add( 'a', 1 )

			expect( result ).to.equal( store )
			expect( store.get( 'a' ) ).to.equal( 1 )

		} )

		it( 'throws when the key already exists and override is disabled', function () {

			const store = new Store()
			store.add( 'a', 1 )

			expect( () => store.add( 'a', 2 ) ).to.throw( TypeError, 'Item with key (a) already exist in collection !' )

		} )

		it( 'overwrites when allowOverride is enabled', function () {

			const store = new Store( { allowOverride: true } )
			store.add( 'a', 1 )
			store.add( 'a', 2 )

			expect( store.get( 'a' ) ).to.equal( 2 )

		} )

		it( 'overwrites when the force flag is passed even with override disabled', function () {

			const store = new Store()
			store.add( 'a', 1 )
			store.add( 'a', 2, true )

			expect( store.get( 'a' ) ).to.equal( 2 )

		} )

		it( 'runs the key and value validators', function () {

			const positiveKey = {
				validator: ( key ) => typeof key === 'string',
				error:     'Key must be a string'
			}
			const positiveValue = {
				validator: ( value ) => typeof value === 'number',
				error:     ( value ) => `Value ${ value } is not a number`
			}

			const store = new Store( { keyValidators: [ positiveKey ], valueValidators: [ positiveValue ] } )

			store.add( 'a', 1 )

			expect( () => store.add( 'a', 1 ) ).to.throw( TypeError ) // duplicate detected first via contain
			expect( () => store.add( 'b', 'not a number' ) ).to.throw( TypeError, 'Value not a number is not a number' )

		} )

		it( 'falls back to a generic message when the validator error is not usable', function () {

			const brokenValidator = {
				validator: () => false,
				error:     42
			}

			const store = new Store( { valueValidators: [ brokenValidator ] } )

			expect( () => store.add( 'a', 1 ) ).to.throw( TypeError, '1 is invalid.' )

		} )

	} )

	describe( 'contain', function () {

		it( 'returns true for a known key with a defined value', function () {

			const store = new Store()
			store.add( 'a', 1 )

			expect( store.contain( 'a' ) ).to.equal( true )

		} )

		it( 'returns false for an unknown key', function () {

			const store = new Store()

			expect( store.contain( 'a' ) ).to.equal( false )

		} )

		it( 'reports a key holding undefined as NOT contained', function () {

			// BUG: contain uses isNotUndefined on the stored value, so a key
			// explicitly mapped to undefined is reported as missing
			const store = new Store( { allowOverride: true } )
			store.add( 'a', undefined )

			expect( store.get( 'a' ) ).to.equal( undefined )
			expect( store.contain( 'a' ) ).to.equal( false )

		} )

	} )

	describe( 'get, remove and clear', function () {

		it( 'get returns undefined for an unknown key', function () {

			const store = new Store()

			expect( store.get( 'nope' ) ).to.equal( undefined )

		} )

		it( 'remove deletes the key and returns this', function () {

			const store = new Store()
			store.add( 'a', 1 )

			expect( store.remove( 'a' ) ).to.equal( store )
			expect( store.contain( 'a' ) ).to.equal( false )

		} )

		it( 'remove is a no-op on an unknown key', function () {

			const store = new Store()

			expect( store.remove( 'nope' ) ).to.equal( store )

		} )

		it( 'clear resets the collection', function () {

			const store = new Store()
			store.add( 'a', 1 )

			expect( store.clear() ).to.equal( store )
			expect( store.collection ).to.deep.equal( {} )

		} )

	} )

	describe( 'keys and values getters', function () {

		it( 'expose the collection keys and values', function () {

			const store = new Store( { collection: { a: 1, b: 2 } } )

			expect( store.keys ).to.deep.equal( [ 'a', 'b' ] )
			expect( store.values ).to.deep.equal( [ 1, 2 ] )

		} )

	} )

	describe( 'fluent setters', function () {

		it( 'setCollection and setAllowOverride return this', function () {

			const store = new Store()

			expect( store.setCollection( { a: 1 } ) ).to.equal( store )
			expect( store.setAllowOverride( true ) ).to.equal( store )

		} )

		it( 'setKeyValidators and setValueValidators are broken', function () {

			// BUG: both methods call the getter as a function
			// (this.keyValidators( value ) instead of this.keyValidators = value)
			// so they always throw "this.keyValidators is not a function"
			const store = new Store()

			expect( () => store.setKeyValidators( [] ) ).to.throw( TypeError )
			expect( () => store.setValueValidators( [] ) ).to.throw( TypeError )

		} )

	} )

} )