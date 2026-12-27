import { BinaryConverter } from '../BinaryConverter.js'

// import { DefaultBinarySerializer } from '../BinarySerializer'

class DateBinaryConverter extends BinaryConverter {
    constructor( serializer ) { super( Date, serializer ) }

    to( writer, instance, options = {} ) {
        const utc = instance.toUTCString()
        this.serializer._serialize( utc )
//        DefaultBinarySerializer._serialize( utc )
    }

    from( reader, options = {} ) {
        const utcString = this.serializer._deserialize()
//        const utcString = DefaultBinarySerializer._deserialize()
        return new Date( utcString )
    }
}

export { DateBinaryConverter }
