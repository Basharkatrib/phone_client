import { useEffect, useState } from "react"
import { getImageUrl } from "../utils/api"
import "./ProductImageField.css"

export const emptyImageFields = () => ({
    images: [],
    existingImages: [],
    removedImageIds: [],
    coverImageId: null,
    newCoverIndex: null,
})

export const imageFieldsFromProduct = (product) => {
    const existingImages = Array.isArray(product?.images)
        ? product.images.filter((img) => img && img.id)
        : []

    return {
        images: [],
        existingImages,
        removedImageIds: [],
        coverImageId: existingImages[0]?.id ?? null,
        newCoverIndex: null,
    }
}

export function appendImageFields(formData, fields) {
    const usingNewCover = fields.newCoverIndex !== null && fields.images[fields.newCoverIndex]

    if (usingNewCover) {
        formData.append("image", fields.images[fields.newCoverIndex])
        fields.images.forEach((file, index) => {
            if (index !== fields.newCoverIndex) {
                formData.append("images[]", file)
            }
        })
    } else {
        fields.images.forEach((file) => formData.append("images[]", file))
        if (fields.coverImageId) {
            formData.append("cover_image_id", fields.coverImageId)
        }
    }

    fields.removedImageIds.forEach((id) => formData.append("delete_image_ids[]", id))
}

export function imageFieldsError(fields) {
    const kept = fields.existingImages.filter((img) => !fields.removedImageIds.includes(img.id))
    const total = kept.length + fields.images.length
    if (total < 1) return "Add at least one product image"
    if (total > 8) return "A product can have up to 8 images"
    return null
}

export default function ProductImageField({ fields, onChange }) {
    const [previews, setPreviews] = useState([])
    const kept = fields.existingImages.filter((img) => !fields.removedImageIds.includes(img.id))

    useEffect(() => {
        const urls = fields.images.map((file) => URL.createObjectURL(file))
        setPreviews(urls)
        return () => urls.forEach((url) => URL.revokeObjectURL(url))
    }, [fields.images])

    const addFiles = (e) => {
        const room = 8 - kept.length - fields.images.length
        const selected = Array.from(e.target.files || []).slice(0, Math.max(room, 0))
        e.target.value = ""
        if (!selected.length) return
        onChange({ ...fields, images: [...fields.images, ...selected] })
    }

    const removeNew = (index) => {
        const images = fields.images.filter((_, i) => i !== index)
        let newCoverIndex = fields.newCoverIndex
        if (newCoverIndex === index) newCoverIndex = null
        else if (newCoverIndex !== null && newCoverIndex > index) newCoverIndex -= 1
        onChange({ ...fields, images, newCoverIndex })
    }

    const removeExisting = (id) => {
        const removedImageIds = [...fields.removedImageIds, id]
        let coverImageId = fields.coverImageId
        if (coverImageId === id) {
            const next = fields.existingImages.find((img) => img.id !== id && !removedImageIds.includes(img.id))
            coverImageId = next?.id ?? null
        }
        onChange({ ...fields, removedImageIds, coverImageId })
    }

    return (
        <div className="form-group">
            <label>Product Images</label>
            <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                multiple
                onChange={addFiles}
            />
            <p className="field-hint">Add up to 8 images. The main image is the one shown in product lists.</p>
            <div className="image-preview-grid">
                {kept.map((img) => {
                    const isCover = fields.newCoverIndex === null && fields.coverImageId === img.id
                    return (
                        <div key={img.id} className={`image-preview-item ${isCover ? "is-cover" : ""}`}>
                            <img src={getImageUrl(img.image)} alt="" />
                            {isCover && <span className="cover-badge">Main</span>}
                            <div className="image-preview-actions">
                                {!isCover && (
                                    <button type="button" onClick={() => onChange({ ...fields, coverImageId: img.id, newCoverIndex: null })}>
                                        Set as main
                                    </button>
                                )}
                                <button type="button" onClick={() => removeExisting(img.id)}>Remove</button>
                            </div>
                        </div>
                    )
                })}
                {fields.images.map((file, index) => {
                    const isCover = fields.newCoverIndex === index || (fields.newCoverIndex === null && kept.length === 0 && index === 0)
                    return (
                        <div key={`${file.name}-${file.lastModified}-${index}`} className={`image-preview-item ${isCover ? "is-cover" : ""}`}>
                            <img src={previews[index]} alt="" />
                            {isCover && <span className="cover-badge">Main</span>}
                            <div className="image-preview-actions">
                                {!isCover && (
                                    <button type="button" onClick={() => onChange({ ...fields, newCoverIndex: index, coverImageId: null })}>
                                        Set as main
                                    </button>
                                )}
                                <button type="button" onClick={() => removeNew(index)}>Remove</button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
