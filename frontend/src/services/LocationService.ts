
const API_BASE = "https://esgoo.net/api-tinhthanh";

export class LocationService {
    private static instance: LocationService;
    private provinces: any[] = [];
    private districts: Map<string, any[]> = new Map();
    private wards: Map<string, any[]> = new Map();

    private constructor() { }

    public static getInstance(): LocationService {
        if (!LocationService.instance) {
            LocationService.instance = new LocationService();
        }
        return LocationService.instance;
    }

    async getProvinces(): Promise<any[]> {
        if (this.provinces.length > 0) return this.provinces;
        try {
            const response = await fetch(`${API_BASE}/1/0.htm`);
            const data = await response.json();
            if (data.error === 0) {
                this.provinces = data.data;
                return this.provinces;
            }
        } catch (error) {
            console.error("LocationService: Error fetching provinces", error);
        }
        return [];
    }

    async getDistricts(provinceId: string): Promise<any[]> {
        if (!provinceId) return [];
        if (this.districts.has(provinceId)) return this.districts.get(provinceId)!;

        try {
            const response = await fetch(`${API_BASE}/2/${provinceId}.htm`);
            const data = await response.json();
            if (data.error === 0) {
                this.districts.set(provinceId, data.data);
                return data.data;
            }
        } catch (error) {
            console.error(`LocationService: Error fetching districts for province ${provinceId}`, error);
        }
        return [];
    }

    async getWards(districtId: string): Promise<any[]> {
        if (!districtId) return [];
        if (this.wards.has(districtId)) return this.wards.get(districtId)!;

        try {
            const response = await fetch(`${API_BASE}/3/${districtId}.htm`);
            const data = await response.json();
            if (data.error === 0) {
                this.wards.set(districtId, data.data);
                return data.data;
            }
        } catch (error) {
            console.error(`LocationService: Error fetching wards for district ${districtId}`, error);
        }
        return [];
    }
}
