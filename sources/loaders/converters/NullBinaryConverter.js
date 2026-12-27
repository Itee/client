import { BinaryConverter } from '../BinaryConverter.js'

class NullBinaryConverter extends BinaryConverter {
    constructor( serializer ) { super( null, serializer ) }

    to( writer, instance, options = {} ) {}

    from( reader, options = {} ) {
        return null
    }
}

export { NullBinaryConverter }
