import { BinaryConverter } from '../BinaryConverter.js'

class UndefinedBinaryConverter extends BinaryConverter {
    constructor( serializer ) { super( null, serializer ) }

    to( writer, instance, options = {} ) {}

    from( reader, options = {} ) {
        return undefined
    }
}

export { UndefinedBinaryConverter }
