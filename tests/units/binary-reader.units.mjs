/**
 * Characterization tests for the BinaryReader class.
 *
 * These tests freeze the CURRENT observable behavior of the BinaryReader,
 * including known defects, so regressions are detected. Defects are marked
 * with a "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { BinaryReader, Endianness, Byte } from '../../sources/loaders/BinaryReader.js'

/**
 * Build a reader over the given bytes.
 *
 * @param {number[]} bytes
 * @param {object} [options]
 * @return {BinaryReader}
 */
function readerOver( bytes, options = {} ) {

	const buffer = new ArrayBuffer( bytes.length )
	const view   = new Uint8Array( buffer )
	view.set( bytes )

	return new BinaryReader( { ...options, buffer } )

}

describe( 'binaryReaderUnits', function () {

	describe( 'enums', function () {

		it( 'Endianness exposes Little as true and Big as false', function () {

			expect( Endianness.Little ).to.equal( true )
			expect( Endianness.Big ).to.equal( false )

		} )

		it( 'Byte exposes the byte sizes', function () {

			expect( Byte.One ).to.equal( 1 )
			expect( Byte.Two ).to.equal( 2 )
			expect( Byte.Four ).to.equal( 4 )
			expect( Byte.Eight ).to.equal( 8 )

		} )

	} )

	describe( 'constructor and setters', function () {

		it( 'defaults to an empty buffer at offset zero', function () {

			const reader = new BinaryReader()

			expect( reader.buffer ).to.be.an.instanceof( ArrayBuffer )
			expect( reader.buffer.byteLength ).to.equal( 0 )
			expect( reader.offset ).to.equal( 0 )
			expect( reader.length ).to.equal( 0 )
			expect( reader.endianness ).to.equal( Endianness.Little )

		} )

		it( 'ignores the offset and length constructor parameters', function () {

			// BUG: the constructor accepts offset and length but never uses them
			const reader = new BinaryReader( { offset: 4, length: 8 } )

			expect( reader.offset ).to.equal( 0 )
			expect( reader.length ).to.equal( 0 )

		} )

		it( 'validates the buffer setter', function () {

			const reader = new BinaryReader()

			expect( () => { reader.buffer = null } ).to.throw( TypeError, 'Buffer cannot be null' )
			expect( () => { reader.buffer = undefined } ).to.throw( TypeError, 'Buffer cannot be undefined' )
			expect( () => { reader.buffer = {} } ).to.throw( TypeError, 'Buffer cannot be an instance of Object' )

		} )

		it( 'validates the offset and length setters', function () {

			const reader = new BinaryReader()

			expect( () => { reader.offset = null } ).to.throw( TypeError, 'Offset cannot be null' )
			expect( () => { reader.offset = 'str' } ).to.throw( TypeError, 'Offset cannot be an instance of String' )
			expect( () => { reader.length = null } ).to.throw( TypeError, 'Length cannot be null' )
			expect( () => { reader.length = 'str' } ).to.throw( TypeError, 'Length cannot be an instance of String' )

		} )

		it( 'validates the endianness setter', function () {

			const reader = new BinaryReader()

			expect( () => { reader.endianness = null } ).to.throw( TypeError, 'Endianness cannot be null' )
			expect( () => { reader.endianness = 1 } ).to.throw( TypeError, 'Endianness cannot be an instance of Number' )

		} )

		it( 'setBuffer is fluent and defaults offset and length', function () {

			const buffer = new ArrayBuffer( 8 )
			const reader = new BinaryReader()

			const result = reader.setBuffer( buffer )

			expect( result ).to.equal( reader )
			expect( reader.buffer ).to.equal( buffer )
			expect( reader.offset ).to.equal( 0 )
			expect( reader.length ).to.equal( 8 )

		} )

		it( 'setOffset, setLength and setEndianness are fluent', function () {

			const reader = readerOver( [ 0, 0, 0, 0, 0, 0, 0, 0 ] )

			// BUG: setOffset rebuilds the DataView with the current length, so it
			// throws while offset + length exceeds the buffer until length shrinks
			expect( reader.setLength( 4 ) ).to.equal( reader )
			expect( reader.setOffset( 1 ) ).to.equal( reader )
			expect( reader.setEndianness( Endianness.Big ) ).to.equal( reader )
			expect( reader.offset ).to.equal( 1 )
			expect( reader.length ).to.equal( 4 )
			expect( reader.endianness ).to.equal( Endianness.Big )

		} )

	} )

	describe( 'isEndOfFile', function () {

		it( 'is true when the offset reached the length', function () {

			const reader = readerOver( [ 1, 2 ] )

			expect( reader.isEndOfFile() ).to.equal( false )

			reader.skipOffsetTo( 2 )

			expect( reader.isEndOfFile() ).to.equal( true )

		} )

	} )

	describe( 'primitive getters', function () {

		it( 'getBoolean returns true only for odd bytes', function () {

			const reader = readerOver( [ 0b00000011, 0b00000010 ] )

			expect( reader.getBoolean() ).to.equal( true )
			expect( reader.getBoolean() ).to.equal( false )

		} )

		it( 'getInt8 and getUint8 read single bytes', function () {

			const reader = readerOver( [ 0xFF, 0x7F ] )

			expect( reader.getInt8() ).to.equal( -1 )
			expect( reader.getUint8() ).to.equal( 127 )

		} )

		it( 'getInt16 and getUint16 honor the endianness', function () {

			const little = readerOver( [ 0x12, 0x34, 0x12, 0x34 ] )
			const big    = readerOver( [ 0x12, 0x34, 0x12, 0x34 ], { endianness: Endianness.Big } )

			expect( little.getUint16() ).to.equal( 0x3412 )
			expect( little.getInt16() ).to.equal( 0x3412 )

			expect( big.getUint16() ).to.equal( 0x1234 )
			expect( big.getInt16() ).to.equal( 0x1234 )

		} )

		it( 'getInt32 and getUint32 honor the endianness', function () {

			const little = readerOver( [ 0x01, 0x02, 0x03, 0x04 ] )
			const big    = readerOver( [ 0x01, 0x02, 0x03, 0x04 ], { endianness: Endianness.Big } )

			expect( little.getUint32() ).to.equal( 0x04030201 )
			expect( big.getUint32() ).to.equal( 0x01020304 )

		} )

		it( 'getInt32 reads negative values', function () {

			const reader = readerOver( [ 0xFF, 0xFF, 0xFF, 0xFF ] )

			expect( reader.getInt32() ).to.equal( -1 )

		} )

		it( 'getFloat32 and getFloat64 read floats', function () {

			const floatBuffer = new ArrayBuffer( 16 )
			const floatView   = new DataView( floatBuffer )
			floatView.setFloat32( 0, 1.5, true )
			floatView.setFloat64( 4, -2.25, true )

			const reader = new BinaryReader( { buffer: floatBuffer } )

			expect( reader.getFloat32() ).to.equal( 1.5 )
			expect( reader.getFloat64() ).to.equal( -2.25 )

		} )

		it( 'array getters read consecutive values', function () {

			const reader = readerOver( [ 1, 0, 0, 0, 2, 0, 0, 0 ] )

			expect( reader.getUint32Array( 2 ) ).to.deep.equal( [ 1, 2 ] )

		} )

		it( 'moveNext false keeps the offset unchanged', function () {

			const reader = readerOver( [ 10, 20, 30 ] )

			expect( reader.getUint8( false ) ).to.equal( 10 )
			expect( reader.offset ).to.equal( 0 )
			expect( reader.getUint8() ).to.equal( 10 )
			expect( reader.offset ).to.equal( 1 )

		} )

	} )

	describe( 'getInt64 and getUint64', function () {

		it( 'getInt64 composes little endian words low first', function () {

			const reader = readerOver( [ 0x01, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00 ] )

			expect( reader.getInt64() ).to.equal( 0x100000001 )

		} )

		it( 'getInt64 composes big endian words high first', function () {

			// In big endian the high word comes first, so 0x00000001 then 0x00000001
			const reader = readerOver(
				[ 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01 ],
				{ endianness: Endianness.Big }
			)

			expect( reader.getInt64() ).to.equal( 0x100000001 )

		} )

		it( 'getInt64 reads negative values through two complement', function () {

			const reader = readerOver( [ 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF ] )

			expect( reader.getInt64() ).to.equal( -1 )

		} )

		it( 'getInt64 supports moveNext false', function () {

			const reader = readerOver( [ 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF ] )

			expect( reader.getInt64( false ) ).to.equal( -1 )
			expect( reader.offset ).to.equal( 0 )

		} )

		it( 'getUint64 composes words without sign handling', function () {

			const reader = readerOver( [ 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF ] )

			expect( reader.getUint64() ).to.equal( 0xFFFFFFFFFFFFFFFF )

		} )

		it( 'getInt64Array and getUint64Array read consecutive values', function () {

			const reader = readerOver( [ 1, 2, 3, 4, 5, 6, 7, 8 ] )

			expect( reader.getInt64Array( 1 ) ).to.deep.equal( [ 0x0807060504030201 ] )

		} )

	} )

	describe( 'string and buffer getters', function () {

		it( 'getChar reads a single character', function () {

			const reader = readerOver( [ 65, 66 ] )

			expect( reader.getChar() ).to.equal( 'A' )
			expect( reader.getChar() ).to.equal( 'B' )

		} )

		it( 'getString reads the given number of characters', function () {

			const reader = readerOver( [ 72, 105 ] )

			expect( reader.getString( 2 ) ).to.equal( 'Hi' )

		} )

		it( 'getArrayBuffer slices the given number of bytes', function () {

			const reader = readerOver( [ 1, 2, 3, 4 ] )
			const slice  = reader.getArrayBuffer( 2 )

			expect( slice.byteLength ).to.equal( 2 )
			expect( new Uint8Array( slice )[ 0 ] ).to.equal( 1 )
			expect( new Uint8Array( slice )[ 1 ] ).to.equal( 2 )
			expect( reader.offset ).to.equal( 2 )

		} )

	} )

	describe( 'offset navigation', function () {

		it( 'skipOffsetTo sets the offset', function () {

			const reader = readerOver( [ 1, 2, 3 ] )
			reader.skipOffsetTo( 2 )

			expect( reader.offset ).to.equal( 2 )

		} )

		it( 'skipOffsetOf advances by the given number of bytes', function () {

			const reader = readerOver( [ 1, 2, 3 ] )
			reader.skipOffsetOf( 2 )

			expect( reader.offset ).to.equal( 2 )

		} )

	} )

	describe( 'bit getters', function () {

		it( 'getBit8 reads bits least significant first', function () {

			// 0b00000101 = 5 → bits: 1, 0, 1
			const reader = readerOver( [ 0x05 ] )

			expect( reader.getBit8() ).to.equal( 1 )
			expect( reader.getBit8() ).to.equal( 0 )
			expect( reader.getBit8() ).to.equal( 1 )

		} )

		it( 'getBits8 composes bits least significant first', function () {

			const reader = readerOver( [ 0x05 ] )

			expect( reader.getBits8( 3 ) ).to.equal( 0b101 )

		} )

		it( 'skipBitOffsetTo reads a wider bit field when needed', function () {

			const reader = readerOver( [ 0xFF, 0xFF ] )
			reader.skipBitOffsetTo( 9 )

			// A 16 bit word was consumed from the stream
			expect( reader.offset ).to.equal( 2 )

		} )

		it( 'skipBitOffsetTo rejects offsets above 32 bits', function () {

			const reader = readerOver( new Array( 8 ).fill( 0xFF ) )

			expect( () => reader.skipBitOffsetTo( 33 ) ).to.throw(
				RangeError,
				'You cannot skip more than 32 bits. Please use skipOffsetOf instead !'
			)

		} )

	} )

} )