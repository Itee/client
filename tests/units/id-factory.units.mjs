/**
 * Characterization tests for the IdFactory class (deprecated).
 *
 * These tests freeze the CURRENT observable behavior of the IdFactory,
 * including known defects, so regressions are detected. Defects are marked
 * with a "BUG" note and are intentionally NOT fixed here.
 */

import { expect } from 'chai'

import { IdFactory, IdFactoryType } from '../../sources/utils/IdFactory.js'

describe( 'idFactoryUnits', function () {

	describe( 'IdFactoryType', function () {

		it( 'exposes Number, String and Uuid', function () {

			expect( IdFactoryType.Number ).to.equal( 0 )
			expect( IdFactoryType.String ).to.equal( 1 )
			expect( IdFactoryType.Uuid ).to.equal( 2 )

		} )

	} )

	describe( 'constructor', function () {

		it( 'throws on the default arguments because the null base fails the Number check', function () {

			// BUG: the default base (null) is rejected by the base setter
			// since isNotNumber(null) is true, so new IdFactory() always throws
			expect( () => new IdFactory() ).to.throw( Error, 'Invalide Base ! It does not match the type.' )

		} )

		it( 'accepts an explicit type and a matching base', function () {

			const factory = new IdFactory( IdFactoryType.String, 'id-' )

			expect( factory.type ).to.equal( IdFactoryType.String )
			expect( factory.base ).to.equal( 'id-' )

		} )

	} )

	describe( 'type setter', function () {

		it( 'rejects null, undefined and unknown values with a TypeError because the error message calls the missing types() method', function () {

			// BUG: the intended Error message template calls IdFactoryType.types()
			// which does not exist, so a TypeError escapes instead
			const factory = new IdFactory( IdFactoryType.String, '' )

			expect( () => { factory.type = null } ).to.throw( TypeError, 'types is not a function' )
			expect( () => { factory.type = undefined } ).to.throw( TypeError, 'types is not a function' )
			expect( () => { factory.type = 99 } ).to.throw( TypeError, 'types is not a function' )

		} )

		it( 'accepts the enum values', function () {

			const factory = new IdFactory( IdFactoryType.String, '' )

			factory.type = IdFactoryType.Uuid

			expect( factory.type ).to.equal( IdFactoryType.Uuid )

		} )

	} )

	describe( 'base setter', function () {

		it( 'rejects undefined with the copy-pasted Object3D message', function () {

			// BUG: the message mentions Object3D which is unrelated
			const factory = new IdFactory( IdFactoryType.String, '' )

			expect( () => { factory.base = undefined } ).to.throw(
				Error,
				'Base cannot be undefined ! Expect an instance of Object3D.'
			)

		} )

		it( 'rejects a number base when the type is String', function () {

			const factory = new IdFactory( IdFactoryType.String, '' )

			expect( () => { factory.base = 1 } ).to.throw( Error, 'Invalide Base ! It does not match the type.' )

		} )

		it( 'rejects a string base when the type is Number', function () {

			const factory = new IdFactory( IdFactoryType.Number, 0 )

			expect( () => { factory.base = 'str' } ).to.throw( Error, 'Invalide Base ! It does not match the type.' )

		} )

		it( 'accepts any base for the Uuid type because the check is commented out', function () {

			const factory = new IdFactory( IdFactoryType.Uuid, null )

			expect( () => { factory.base = 123 } ).to.not.throw()

		} )

	} )

	describe( 'fluent setters', function () {

		it( 'setType and setBase return the factory', function () {

			const factory = new IdFactory( IdFactoryType.String, '' )

			expect( factory.setType( IdFactoryType.Uuid ) ).to.equal( factory )
			expect( factory.setBase( 'x' ) ).to.equal( factory )
			expect( factory.type ).to.equal( IdFactoryType.Uuid )
			expect( factory.base ).to.equal( 'x' )

		} )

	} )

	describe( 'createId', function () {

		it( 'prefixes the counter with a string base', function () {

			const factory = new IdFactory( IdFactoryType.String, 'id-' )

			expect( factory.createId() ).to.equal( 'id-0' )
			expect( factory.createId() ).to.equal( 'id-1' )

		} )

		it( 'adds the counter to a number base', function () {

			const factory = new IdFactory( IdFactoryType.Number, 100 )

			expect( factory.createId() ).to.equal( 100 )
			expect( factory.createId() ).to.equal( 101 )

		} )

	} )

} )