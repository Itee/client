import { BinaryConverter } from '../BinaryConverter.js'

class RegExBinaryConverter extends BinaryConverter {
    constructor( serializer ) { super( RegExp, serializer ) }

    from( reader, options = {} ) {
        return new RegExp()
    }
}

export { RegExBinaryConverter }
