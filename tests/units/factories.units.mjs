/**
 * Characterization tests for the factory classes.
 *
 * These tests freeze the CURRENT observable behavior of AbstractFactory,
 * InstancingFactory and CloningFactory, including known defects, so regressions
 * are detected. Defects are marked with a "BUG" note and are intentionally NOT
 * fixed here.
 */

import { expect } from 'chai'

import { AbstractFactory } from '../../sources/cores/AbstractFactory.js'
import { CloningFactory } from '../../sources/cores/CloningFactory.js'
import { InstancingFactory } from '../../sources/cores/InstancingFactory.js'

describe( 'factoriesUnits', function () {

	describe( 'AbstractFactory', function () {

		it( 'is a Store subclass', function () {

			const factory = new AbstractFactory()

			expect( factory ).to.be.an.instanceof( AbstractFactory )
			expect( factory.collection ).to.deep.equal( {} )

		} )

		it( 'create is an empty stub returning undefined', function () {

			const factory = new AbstractFactory()

			expect( factory.create( 'anything' ) ).to.equal( undefined )

		} )

	} )

	describe( 'InstancingFactory', function () {

		class Widget {

			constructor( scale = 1 ) {

				this.scale = scale

			}

		}

		it( 'never instantiates because new binds to the get method', function () {

			// BUG: `new this.get( key )( ...parameters )` parses as
			// `( new this.get( key ) )( ...parameters )`, so `new` is invoked on
			// Store.prototype.get which is not a constructor. The registered
			// class is never instantiated and the parameters are never passed.
			const factory = new InstancingFactory()
			factory.add( 'widget', Widget )

			expect( () => factory.create( 'widget', 3 ) ).to.throw(
				TypeError,
				'this.get is not a constructor'
			)

		} )

		it( 'throws the same way when the key is unknown', function () {

			const factory = new InstancingFactory()

			// Same precedence bug, the message is identical whatever the key
			expect( () => factory.create( 'nope' ) ).to.throw( TypeError )

		} )

	} )

	describe( 'CloningFactory', function () {

		it( 'calls clone on the registered value with the given parameters', function () {

			const prototype = {
				clone( suffix = '' ) {

					return { cloned: true, suffix }

				}
			}

			const factory = new CloningFactory()
			factory.add( 'proto', prototype )

			const clone = factory.create( 'proto', '-x' )

			expect( clone.cloned ).to.equal( true )
			expect( clone.suffix ).to.equal( '-x' )

		} )

		it( 'throws when the key is unknown because get returns undefined', function () {

			const factory = new CloningFactory()

			// undefined.clone(...) throws a TypeError
			expect( () => factory.create( 'nope' ) ).to.throw( TypeError )

		} )

	} )

} )