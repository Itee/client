/**
 * Characterization tests for the BinarySerializer class.
 *
 * These tests freeze the CURRENT observable behavior of the BinarySerializer
 * and its converters, including known defects, so regressions are detected.
 * Defects are marked with a "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import {
	BinarySerializer,
	DefaultBinarySerializer,
	BinaryType,
	isDate,
	isRegEx
} from '../../sources/loaders/BinarySerializer.js'
import { ObjectBinaryConverter } from '../../sources/loaders/converters/ObjectBinaryConverter.js'

describe( 'binarySerializerUnits', function () {

	describe( 'BinaryType', function () {

		it( 'is a plain object mapping type names to bytes', function () {

			expect( BinaryType ).to.deep.equal( {
				Null:        0,
				Undefined:   1,
				Boolean:     2,
				Number:      3,
				String:      4,
				Date:        5,
				RegEx:       6,
				Array:       7,
				Object:      8,
				UserDefined: 255
			} )

		} )

	} )

	describe( 'isDate', function () {

		it( 'accepts any number', function () {

			// BUG: every number is considered a date
			expect( isDate( 5 ) ).to.equal( true )
			expect( isDate( -1.5 ) ).to.equal( true )

		} )

		it( 'accepts parseable strings and rejects the others', function () {

			expect( isDate( 'Mon, 05 Jan 2026 12:00:00 GMT' ) ).to.equal( true )
			expect( isDate( 'not a date' ) ).to.equal( false )

		} )

		it( 'accepts valid Date instances', function () {

			expect( isDate( new Date() ) ).to.equal( true )
			expect( isDate( new Date( 'invalid' ) ) ).to.equal( false )

		} )

	} )

	describe( 'isRegEx', function () {

		it( 'detects RegExp instances', function () {

			expect( isRegEx( /abc/ ) ).to.equal( true )
			expect( isRegEx( 'abc' ) ).to.equal( false )

		} )

	} )

	describe( 'DefaultBinarySerializer', function () {

		it( 'is a shared BinarySerializer instance', function () {

			expect( DefaultBinarySerializer ).to.be.an.instanceof( BinarySerializer )

		} )

	} )

	describe( 'serialize type detection', function () {

		let serializer

		beforeEach( function () {

			serializer = new BinarySerializer()

		} )

		/**
		 * Read the first type byte of a serialized value.
		 *
		 * @param {*} value
		 * @return {number}
		 */
		function typeOf( value ) {

			const buffer = serializer.serialize( value )

			return new Uint8Array( buffer )[ 0 ]

		}

		it( 'tags null, undefined, boolean, number, string', function () {

			expect( typeOf( null ) ).to.equal( BinaryType.Null )
			expect( typeOf( undefined ) ).to.equal( BinaryType.Undefined )
			expect( typeOf( true ) ).to.equal( BinaryType.Boolean )
			expect( typeOf( 5 ) ).to.equal( BinaryType.Number )
			expect( typeOf( 'str' ) ).to.equal( BinaryType.String )

		} )

		it( 'checks Number before Date so numbers never become dates', function () {

			// isDate(5) is true but Number is checked first in the chain
			expect( typeOf( 5 ) ).to.equal( BinaryType.Number )
			expect( typeOf( new Date( 0 ) ) ).to.equal( BinaryType.Date )

		} )

		it( 'tags regexp and array values', function () {

			expect( typeOf( /abc/ ) ).to.equal( BinaryType.RegEx )
			expect( typeOf( [ 1 ] ) ).to.equal( BinaryType.Array )

		} )

		it( 'throws on populated objects and user defined instances', function () {

			// BUG: ObjectBinaryConverter.to destructures property descriptors as
			// [ key, property ] pairs which are not iterable, so any object with
			// at least one writable enumerable own property throws
			expect( () => typeOf( { a: 1 } ) ).to.throw( TypeError, 'for is not iterable' )

			class Custom {

				constructor( value ) {

					this.value = value

				}

			}
			expect( () => typeOf( new Custom( 1 ) ) ).to.throw( TypeError, 'for is not iterable' )

			// A user defined instance without own properties writes a zero count
			// and serializes fine, which is why the class above needs a field
			class Empty {}
			expect( typeOf( new Empty() ) ).to.equal( BinaryType.UserDefined )

		} )

		it( 'clips the returned buffer to the written offset', function () {

			const buffer = serializer.serialize( 'hello' )

			expect( buffer.byteLength ).to.be.at.most( 1024 )
			expect( buffer.byteLength ).to.equal( 1 + 4 + 5 )

		} )

	} )

	describe( 'round trips', function () {

		let serializer

		beforeEach( function () {

			serializer = new BinarySerializer()

		} )

		it( 'round trips null and undefined', function () {

			expect( serializer.deserialize( serializer.serialize( null ) ) ).to.equal( null )
			expect( serializer.deserialize( serializer.serialize( undefined ) ) ).to.equal( undefined )

		} )

		it( 'round trips booleans', function () {

			expect( serializer.deserialize( serializer.serialize( true ) ) ).to.equal( true )
			expect( serializer.deserialize( serializer.serialize( false ) ) ).to.equal( false )

		} )

		it( 'round trips numbers and strings', function () {

			expect( serializer.deserialize( serializer.serialize( 42 ) ) ).to.equal( 42 )
			expect( serializer.deserialize( serializer.serialize( 3.14 ) ) ).to.equal( 3.14 )
			expect( serializer.deserialize( serializer.serialize( '' ) ) ).to.equal( '' )
			expect( serializer.deserialize( serializer.serialize( 'hello' ) ) ).to.equal( 'hello' )

		} )

		it( 'round trips dates but loses the milliseconds', function () {

			// BUG: the date is converted with toUTCString which drops milliseconds
			const date = new Date( '2026-01-05T12:00:00.000Z' )
			const roundTripped = serializer.deserialize( serializer.serialize( date ) )

			expect( roundTripped ).to.be.an.instanceof( Date )
			expect( roundTripped.getTime() ).to.equal( date.getTime() )

			const withMs = new Date( '2026-01-05T12:00:00.750Z' )
			expect( serializer.deserialize( serializer.serialize( withMs ) ).getTime() ).to.equal(
				new Date( '2026-01-05T12:00:00.000Z' ).getTime()
			)

		} )

		it( 'round trips arrays including nested ones', function () {

			const source = [ 1, 'two', [ 3, true ] ]

			expect( serializer.deserialize( serializer.serialize( source ) ) ).to.deep.equal( source )

		} )

		it( 'throws on populated plain objects', function () {

			// BUG: ObjectBinaryConverter.to cannot iterate property descriptors
			// so any object with a writable enumerable own property throws
			const source = { a: 1, b: 'two', c: { d: true } }

			expect( () => serializer.serialize( source ) ).to.throw( TypeError, 'for is not iterable' )

			// An empty object writes a zero property count and round trips
			expect( serializer.deserialize( serializer.serialize( {} ) ) ).to.deep.equal( {} )

		} )

		it( 'throws before reaching the non enumerable filtering logic', function () {

			// BUG: the descriptor iteration throws before enumerable filtering
			// can ever be observed, so hidden and visible properties both fail
			const source = {}
			Object.defineProperty( source, 'hidden', { value: 1, enumerable: false, writable: true } )
			source.visible = 2

			expect( () => serializer.serialize( source ) ).to.throw( TypeError, 'for is not iterable' )

		} )

		it( 'throws on user defined classes through an auto registered converter', function () {

			class Point {

				constructor( x, y ) {

					this.x = x
					this.y = y

				}

			}

			// The first serialization logs an info message and auto-registers
			// a generic ObjectBinaryConverter for the class name, then the
			// converter throws on the populated instance
			expect( () => serializer.serialize( new Point( 1, 2 ) ) ).to.throw(
				TypeError,
				'for is not iterable'
			)

		} )

	} )

	describe( 'addConverter and removeConverter', function () {

		it( 'addConverter binds the serializer and registers by class name', function () {

			class Widget {}

			const serializer  = new BinarySerializer()
			const converter   = new ObjectBinaryConverter( Widget, serializer )

			serializer.addConverter( converter )

			expect( converter.serializer ).to.equal( serializer )

			const buffer = serializer.serialize( new Widget( 42 ) )
			expect( serializer.deserialize( buffer ).constructor.name ).to.equal( 'Widget' )

		} )

		it( 'removeConverter is broken because Map has no remove method', function () {

			// BUG: userDefinedConverters.remove is not a function
			class Widget {}

			const serializer = new BinarySerializer()
			const converter  = new ObjectBinaryConverter( Widget, serializer )

			expect( () => serializer.removeConverter( converter ) ).to.throw(
				TypeError,
				'userDefinedConverters.remove is not a function'
			)

		} )

	} )

	describe( 'deserialize edge cases', function () {

		it( 'returns undefined for undefined and empty typed arrays', function () {

			expect( DefaultBinarySerializer.deserialize( undefined ) ).to.equal( undefined )
			expect( DefaultBinarySerializer.deserialize( new Uint8Array( 0 ) ) ).to.equal( undefined )

		} )

		it( 'throws on an unknown type byte', function () {

			expect( () => DefaultBinarySerializer.deserialize( new Uint8Array( [ 99 ] ).buffer ) ).to.throw(
				TypeError,
				'Unable to found appropriate converter for deserialize type: 99'
			)

		} )

		it( 'throws on an empty ArrayBuffer because length detection misses it', function () {

			// BUG: buffer.length is undefined on an ArrayBuffer so the empty
			// guard never triggers and the read runs on a zero sized DataView
			expect( () => DefaultBinarySerializer.deserialize( new ArrayBuffer( 0 ) ) ).to.throw( RangeError )

		} )

	} )

} )