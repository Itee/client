import {isDateSuite, isRegExSuite} from './loaders/BinarySerializer.bench.js'

const suites = [
	isDateSuite,
	isRegExSuite
]

for ( const suite of suites ) {
	suite.run()
}
