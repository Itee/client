/**
 * Characterization tests for the BinaryWriter class.
 *
 * These tests freeze the CURRENT observable behavior of the BinaryWriter,
 * including known defects, so regressions are detected. Defects are marked
 * with a "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { BinaryWriter }    from '../../sources/loaders/BinaryWriter.js'
import { Endianness }      from '../../sources/loaders/BinaryReader.js'

describe( 'binaryWriterUnits', function () {

	describe( 'constructor', function () {

		it( 'defaults to a 1024 bytes buffer in little endian', function () {

			const writer = new BinaryWriter()

			expect( writer.buffer ).to.be.an.instanceof( ArrayBuffer )
			expect( writer.buffer.byteLength ).to.equal( 1024 )
			expect( writer.offset ).to.equal( 0 )
			expect( writer.length ).to.equal( 1024 )
			expect( writer.endianness ).to.equal( Endianness.Little )

		} )

		it( 'validates the buffer setter', function () {

			expect( () => new BinaryWriter( { buffer: null } ) ).to.throw( TypeError, 'Buffer cannot be null' )
			expect( () => new BinaryWriter( { buffer: {} } ) ).to.throw( TypeError, 'Buffer cannot be an instance of Object' )

			// undefined never reaches the setter, the destructuring default kicks in
			const writer = new BinaryWriter( { buffer: undefined } )
			expect( writer.buffer.byteLength ).to.equal( 1024 )

		} )

	} )

	describe( 'primitive setters', function () {

		it( 'setBoolean writes one byte with only the least bit meaningful', function () {

			const writer = new BinaryWriter()
			writer.setBoolean( true )
			writer.setBoolean( false )

			expect( new Uint8Array( writer.buffer )[ 0 ] ).to.equal( 1 )
			expect( new Uint8Array( writer.buffer )[ 1 ] ).to.equal( 0 )

		} )

		it( 'setInt8 and setUint8 write single bytes', function () {

			const writer = new BinaryWriter()
			writer.setInt8( -1 )
			writer.setUint8( 127 )

			expect( new Uint8Array( writer.buffer )[ 0 ] ).to.equal( 0xFF )
			expect( new Uint8Array( writer.buffer )[ 1 ] ).to.equal( 127 )

		} )

		it( 'setInt16 and setUint16 honor the endianness', function () {

			const little = new BinaryWriter()
			little.setUint16( 0x3412 )
			expect( new Uint8Array( little.buffer )[ 0 ] ).to.equal( 0x12 )
			expect( new Uint8Array( little.buffer )[ 1 ] ).to.equal( 0x34 )

			const big = new BinaryWriter( { endianness: Endianness.Big } )
			big.setUint16( 0x1234 )
			expect( new Uint8Array( big.buffer )[ 0 ] ).to.equal( 0x12 )
			expect( new Uint8Array( big.buffer )[ 1 ] ).to.equal( 0x34 )

		} )

		it( 'setFloat32 and setFloat64 write floats', function () {

			const writer = new BinaryWriter()
			writer.setFloat32( 1.5 )
			writer.setFloat64( -2.25 )

			const view = new DataView( writer.buffer )

			expect( view.getFloat32( 0, true ) ).to.equal( 1.5 )
			expect( view.getFloat64( 4, true ) ).to.equal( -2.25 )

		} )

		it( 'setChar writes the character code', function () {

			const writer = new BinaryWriter()
			writer.setChar( 'A' )

			expect( new Uint8Array( writer.buffer )[ 0 ] ).to.equal( 65 )

		} )

		it( 'setString writes one byte per character', function () {

			const writer = new BinaryWriter()
			writer.setString( 'Hi' )

			const view = new Uint8Array( writer.buffer )

			expect( view[ 0 ] ).to.equal( 72 )
			expect( view[ 1 ] ).to.equal( 105 )
			expect( writer.offset ).to.equal( 2 )

		} )

		it( 'array setters write consecutive values', function () {

			const writer = new BinaryWriter()
			writer.setUint8Array( [ 1, 2, 3 ] )

			const view = new Uint8Array( writer.buffer )

			expect( view[ 0 ] ).to.equal( 1 )
			expect( view[ 1 ] ).to.equal( 2 )
			expect( view[ 2 ] ).to.equal( 3 )

		} )

		it( 'moveNext false keeps the offset unchanged', function () {

			const writer = new BinaryWriter()
			writer.setUint8Array( [ 1, 2, 3 ], false )

			expect( writer.offset ).to.equal( 0 )

		} )

	} )

	describe( '64 bits setters', function () {

		it( 'setInt64 is not implemented', function () {

			const writer = new BinaryWriter()

			expect( () => writer.setInt64( 1 ) ).to.throw( Error, 'Not implemented, sorry... any help is welcome !' )

		} )

		it( 'setUint64 is not implemented', function () {

			const writer = new BinaryWriter()

			expect( () => writer.setUint64( 1 ) ).to.throw( Error, 'Not implemented, sorry... any help is welcome !' )

		} )

		it( 'setInt64Array and setUint64Array propagate the error', function () {

			const writer = new BinaryWriter()

			expect( () => writer.setInt64Array( [ 1 ] ) ).to.throw( Error, 'Not implemented, sorry... any help is welcome !' )
			expect( () => writer.setUint64Array( [ 1 ] ) ).to.throw( Error, 'Not implemented, sorry... any help is welcome !' )

		} )

	} )

	describe( 'buffer auto extension', function () {

		it( 'extends the buffer by 1024 bytes on overflow and keeps the data', function () {

			const writer = new BinaryWriter( { buffer: new ArrayBuffer( 4 ) } )
			writer.setUint8Array( [ 1, 2, 3, 4, 5 ] )

			expect( writer.buffer.byteLength ).to.equal( 1028 )

			const view = new Uint8Array( writer.buffer )

			expect( view[ 0 ] ).to.equal( 1 )
			expect( view[ 4 ] ).to.equal( 5 )

		} )

		it( 'leaves the length property stale after an extension', function () {

			// BUG: _getAndUpdateOffsetBy extends the buffer but never updates
			// this._length, so isEndOfFile() compares against the old size
			const writer = new BinaryWriter( { buffer: new ArrayBuffer( 4 ) } )
			writer.setUint8Array( [ 1, 2, 3, 4, 5 ] )

			expect( writer.buffer.byteLength ).to.equal( 1028 )
			expect( writer.length ).to.equal( 4 )
			expect( writer.isEndOfFile() ).to.equal( false )

		} )

	} )

	describe( 'isEndOfFile', function () {

		it( 'is true when the offset reached the buffer length', function () {

			const writer = new BinaryWriter( { buffer: new ArrayBuffer( 2 ) } )
			writer.setUint8Array( [ 1, 2 ] )

			expect( writer.isEndOfFile() ).to.equal( true )

		} )

	} )

} )