/**
 * Characterization tests for the TConstants enums.
 *
 * These tests freeze the CURRENT observable behavior of the constants, including
 * known defects, so regressions are detected. Defects are marked with a
 * "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import {
	FileFormat,
	HttpStatusCode,
	HttpVerb,
	Keys,
	MimeType,
	Mouse,
	ResponseType
} from '../../sources/cores/TConstants.js'

describe( 'constantsUnits', function () {

	describe( 'FileFormat', function () {

		it( 'exposes the 9 known file formats', function () {

			expect( FileFormat.Asc.value ).to.equal( 'asc' )
			expect( FileFormat.Dae.value ).to.equal( 'dae' )
			expect( FileFormat.Dbf.value ).to.equal( 'dbf' )
			expect( FileFormat.Fbx.value ).to.equal( 'fbx' )
			expect( FileFormat.Mtl.value ).to.equal( 'mtl' )
			expect( FileFormat.Json.value ).to.equal( 'json' )
			expect( FileFormat.Obj.value ).to.equal( 'obj' )
			expect( FileFormat.Shp.value ).to.equal( 'shp' )
			expect( FileFormat.Stl.value ).to.equal( 'stl' )

		} )

		it( 'is frozen with keys/values/entries/includes/toString helpers', function () {

			expect( FileFormat.keys() ).to.include( 'Asc' )
			expect( FileFormat.values() ).to.deep.include( { value: 'asc' } )
			expect( FileFormat.entries() ).to.be.an( 'array' )
			// includes compares by identity, a fresh literal never matches
			expect( FileFormat.includes( FileFormat.Asc ) ).to.equal( true )
			expect( FileFormat.includes( { value: 'asc' } ) ).to.equal( false )
			expect( Object.isFrozen( FileFormat ) ).to.equal( true )

		} )

	} )

	describe( 'HttpStatusCode', function () {

		it( 'exposes the documented status codes', function () {

			expect( HttpStatusCode.Ok.value ).to.equal( 200 )
			expect( HttpStatusCode.Created.value ).to.equal( 201 )
			expect( HttpStatusCode.NotFound.value ).to.equal( 404 )
			expect( HttpStatusCode.InternalServerError.value ).to.equal( 500 )

		} )

		it( 'exposes non standard nginx specific codes', function () {

			// BUG: nginx specific codes are mixed with the standard ones
			expect( HttpStatusCode.ImATeapot.value ).to.equal( 418 )
			expect( HttpStatusCode.NoResponse.value ).to.equal( 444 )
			expect( HttpStatusCode.RailgunError.value ).to.equal( 527 )

		} )

		it( 'is frozen', function () {

			expect( Object.isFrozen( HttpStatusCode ) ).to.equal( true )

		} )

	} )

	describe( 'HttpVerb', function () {

		it( 'maps CRUD verbs to HTTP methods', function () {

			// BUG: Create maps to PUT and Read maps to POST, which is
			// unconventional (Create is usually POST and Read is usually GET)
			expect( HttpVerb.Create.value ).to.equal( 'PUT' )
			expect( HttpVerb.Read.value ).to.equal( 'POST' )
			expect( HttpVerb.Update.value ).to.equal( 'PATCH' )
			expect( HttpVerb.Delete.value ).to.equal( 'DELETE' )

		} )

	} )

	describe( 'Keys', function () {

		it( 'exposes the letter and function keys', function () {

			expect( Keys.A.value ).to.equal( 65 )
			expect( Keys.Z.value ).to.equal( 90 )
			expect( Keys.ENTER.value ).to.equal( 13 )
			expect( Keys.F12.value ).to.equal( 123 )

		} )

		it( 'exposes the digit keys from ZERO to SIX then jumps', function () {

			expect( Keys.ZERO.value ).to.equal( 48 )
			expect( Keys.SIX.value ).to.equal( 54 )
			expect( Keys.SEVEN.value ).to.equal( 55 )

			// BUG: there is no EIGHT key. The member named HEIGHT holds the
			// value 56 (which is the EIGHT key code) and NINE holds 57.
			expect( Keys.EIGHT ).to.equal( undefined )
			expect( Keys.HEIGHT.value ).to.equal( 56 )
			expect( Keys.NINE.value ).to.equal( 57 )

		} )

	} )

	describe( 'MimeType', function () {

		it( 'is an empty enum', function () {

			// BUG: the enum is declared as toEnum( {} ) and exposes nothing
			expect( MimeType.keys() ).to.be.an( 'array' )
			expect( MimeType.keys() ).to.have.lengthOf( 0 )

		} )

	} )

	describe( 'Mouse', function () {

		it( 'exposes the 4 mouse button states', function () {

			expect( Mouse.Wheel.value ).to.equal( -1 )
			expect( Mouse.Left.value ).to.equal( 0 )
			expect( Mouse.Middle.value ).to.equal( 1 )
			expect( Mouse.Right.value ).to.equal( 2 )

		} )

	} )

	describe( 'ResponseType', function () {

		it( 'exposes the fetch response types', function () {

			expect( ResponseType.ArrayBuffer.value ).to.equal( 'arraybuffer' )
			expect( ResponseType.Blob.value ).to.equal( 'blob' )
			expect( ResponseType.Document.value ).to.equal( 'document' )
			expect( ResponseType.Json.value ).to.equal( 'json' )

		} )

		it( 'maps DOMString to the text value', function () {

			expect( ResponseType.DOMString.value ).to.equal( 'text' )

		} )

		it( 'has an empty default value', function () {

			// BUG: the JSDoc claims the default is 'text' but the value is ''
			expect( ResponseType.Default.value ).to.equal( '' )

		} )

	} )

} )