export interface Product {
    id: string | number;
    _id?: string;
    name: string;
    image: string;
    hoverImage: string;
    price: string;
    originalPrice?: string;
    badges: string[];
    isNew?: boolean;
    isHot?: boolean;
    discount?: string;
    soldCount?: number;
    sold?: number;
    salePercentage?: number;
    isSale?: boolean;
    salePrice?: number;
    isActive?: boolean;
    category?: string | { _id?: string; id?: string; name: string };
    categoryId?: string;
    createdAt?: string;
    description?: string;
    rating?: number;
    reviews?: Review[];
    variants?: { color: string; image: string | { url: string; public_id: string }; images?: string[]; isMain?: boolean; sizes?: { size: string; stock: number; sku?: string }[] }[];
    priceRaw?: number;
    salePriceRaw?: number;
    imageSizeGuide?: { url: string; public_id: string };
    variantRaw?: any[];
}

export interface Review {
    _id?: string;
    user: {
        _id?: string;
        name: string;
        avatar?: string;
    } | string;
    rating: number;
    comment: string;
    createdAt: string;
    status?: 'active' | 'hidden';
    product?: string | { _id: string; name: string };
    order?: string | { _id: string; orderNumber: string };
}

export interface ReviewStats {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: {
        5: number;
        4: number;
        3: number;
        2: number;
        1: number;
    };
}

export interface Combo {
    id: number;
    image: string;
    name: string;
}
