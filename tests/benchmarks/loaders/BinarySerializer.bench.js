import * as BinarySerializerNamespace from '../../../sources/loaders/BinarySerializer.js'
import { getBenchmarkPackage } from '../../import.benchmarks.js'
import { getTestingPackage } from '../../import.testing.js'

const Benchmark = await getBenchmarkPackage()
const Testing   = await getTestingPackage()

const isDateSuite = Benchmark.Suite( 'BinarySerializerNamespace.isDate', Testing.createSuiteOptions() )
                                     .add( 'isDate()', Testing.iterateOverDataMap( BinarySerializerNamespace.isDate ), Testing.createBenchmarkOptions() )

const isRegExSuite = Benchmark.Suite( 'BinarySerializerNamespace.isRegEx', Testing.createSuiteOptions() )
                                     .add( 'isRegEx()', Testing.iterateOverDataMap( BinarySerializerNamespace.isRegEx ), Testing.createBenchmarkOptions() )

export { isDateSuite,isRegExSuite }

