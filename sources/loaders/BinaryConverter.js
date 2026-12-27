//import { DefaultBinarySerializer } from './BinarySerializer'

class BinaryConverter {

    constructor( targetType, serializer = null ) {
//    constructor ( targetType, serializer = DefaultBinarySerializer ) {

        this.targetCtor = targetType
        this.serializer = serializer

    }

    /**
     *
     * @param {BinaryWriter} writer
     * @param instance
     * @param options
     */
    to( writer, instance, options = {} ) { }

    /**
     *
     * @param {BinaryReader} reader
     * @param options
     * @returns {*}
     */
    from( reader, options = {} ) {

        return new this.targetCtor()

    }

}

export { BinaryConverter }
