/**
 * Characterization tests for the binary converters.
 *
 * These tests freeze the CURRENT observable behavior of BinaryConverter and
 * its concrete converters, including known defects, so regressions are
 * detected. Defects are marked with a "BUG" note and are intentionally NOT
 * fixed here.
 */

import { expect }          from 'chai'

import { BinaryConverter } from '../../sources/loaders/BinaryConverter.js'
import { BinaryWriter }    from '../../sources/loaders/BinaryWriter.js'
import { BinaryReader }    from '../../sources/loaders/BinaryReader.js'

import { NumberBinaryConverter }  from '../../sources/loaders/converters/NumberBinaryConverter.js'
import { StringBinaryConverter }  from '../../sources/loaders/converters/StringBinaryConverter.js'
import { BooleanBinaryConverter } from '../../sources/loaders/converters/BooleanBinaryConverter.js'
import { NullBinaryConverter }    from '../../sources/loaders/converters/NullBinaryConverter.js'
import { UndefinedBinaryConverter } from '../../sources/loaders/converters/UndefinedBinaryConverter.js'
import { RegExBinaryConverter }   from '../../sources/loaders/converters/RegExBinaryConverter.js'
import { DateBinaryConverter }    from '../../sources/loaders/converters/DateBinaryConverter.js'
import { ArrayBinaryConverter }   from '../../sources/loaders/converters/ArrayBinaryConverter.js'
import { ObjectBinaryConverter }  from '../../sources/loaders/converters/ObjectBinaryConverter.js'

/**
 * Build a reader positioned at the start of the written bytes.
 *
 * @param {BinaryWriter} writer
 * @return {BinaryReader}
 */
function readerOf( writer ) {

	return new BinaryReader( { buffer: writer.buffer.slice( 0, writer.offset ) } )

}

describe( 'convertersUnits', function () {

	describe( 'BinaryConverter base class', function () {

		it( 'stores the target constructor and defaults the serializer to null', function () {

			const converter = new BinaryConverter( Object )

			expect( converter.targetCtor ).to.equal( Object )
			expect( converter.serializer ).to.equal( null )

		} )

		it( 'to writes nothing', function () {

			const converter = new BinaryConverter( Object )
			const writer    = new BinaryWriter()

			converter.to( writer, { a: 1 } )

			expect( writer.offset ).to.equal( 0 )

		} )

		it( 'from returns a new instance of the target constructor', function () {

			class Thing {}

			const converter = new BinaryConverter( Thing )

			expect( converter.from( new BinaryReader() ) ).to.be.an.instanceof( Thing )

		} )

	} )

	describe( 'NumberBinaryConverter', function () {

		it( 'round trips a number through a 64 bits float', function () {

			const converter = new NumberBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, 3.14 )

			const reader = readerOf( writer )

			expect( reader.getFloat64() ).to.equal( 3.14 )

			// getFloat64 advanced the offset, from needs a fresh reader
			expect( converter.from( readerOf( writer ) ) ).to.equal( 3.14 )
			expect( converter.targetCtor ).to.equal( Number )

		} )

	} )

	describe( 'StringBinaryConverter', function () {

		it( 'writes a 32 bits length prefix then the characters', function () {

			const converter = new StringBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, 'Hi' )

			const view = new DataView( writer.buffer )

			expect( view.getUint32( 0, true ) ).to.equal( 2 )
			expect( converter.from( readerOf( writer ) ) ).to.equal( 'Hi' )
			expect( converter.targetCtor ).to.equal( String )

		} )

	} )

	describe( 'BooleanBinaryConverter', function () {

		it( 'round trips booleans', function () {

			const converter = new BooleanBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, true )
			converter.to( writer, false )

			const reader = readerOf( writer )

			expect( converter.from( reader ) ).to.equal( true )
			expect( converter.from( reader ) ).to.equal( false )
			expect( converter.targetCtor ).to.equal( Boolean )

		} )

	} )

	describe( 'NullBinaryConverter', function () {

		it( 'writes nothing and reads null', function () {

			const converter = new NullBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, null )

			expect( writer.offset ).to.equal( 0 )
			expect( converter.from( new BinaryReader() ) ).to.equal( null )
			expect( converter.targetCtor ).to.equal( null )

		} )

	} )

	describe( 'UndefinedBinaryConverter', function () {

		it( 'writes nothing and reads undefined', function () {

			const converter = new UndefinedBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, undefined )

			expect( writer.offset ).to.equal( 0 )
			expect( converter.from( new BinaryReader() ) ).to.equal( undefined )
			expect( converter.targetCtor ).to.equal( null )

		} )

	} )

	describe( 'RegExBinaryConverter', function () {

		it( 'writes nothing and reads an empty RegExp', function () {

			// BUG: to() is not overridden so nothing is written and from()
			// returns a new RegExp() without reading the stream
			const converter = new RegExBinaryConverter( null )
			const writer    = new BinaryWriter()

			converter.to( writer, /abc/gi )

			expect( writer.offset ).to.equal( 0 )

			const roundTripped = converter.from( readerOf( writer ) )

			expect( roundTripped ).to.be.an.instanceof( RegExp )
			expect( roundTripped.source ).to.equal( '(?:)' )
			expect( converter.targetCtor ).to.equal( RegExp )

		} )

	} )

	describe( 'DateBinaryConverter, ArrayBinaryConverter and ObjectBinaryConverter wiring', function () {

		it( 'expose the expected target constructors', function () {

			const serializer = new ( class FakeSerializer {} )()

			expect( new DateBinaryConverter( serializer ).targetCtor ).to.equal( Date )
			expect( new ArrayBinaryConverter( serializer ).targetCtor ).to.equal( Array )

			// ObjectBinaryConverter takes subType first and stores it verbatim as
			// the target constructor, so passing a serializer makes it the target
			expect( new ObjectBinaryConverter().targetCtor ).to.equal( Object )
			expect( new ObjectBinaryConverter( serializer ).targetCtor ).to.equal( serializer )

		} )

		it( 'ObjectBinaryConverter accepts an explicit sub type', function () {

			class Custom {}

			const converter = new ObjectBinaryConverter( Custom, null )

			expect( converter.targetCtor ).to.equal( Custom )

		} )

	} )

} )