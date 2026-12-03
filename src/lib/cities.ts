export interface City {
  name: string;
  lat: number;
  lng: number;
}

export const ZIM_CITIES: City[] = [
  { name: "Harare", lat: -17.8252, lng: 31.0335 },
  { name: "Bulawayo", lat: -20.1539, lng: 28.5874 },
  { name: "Mutare", lat: -18.9707, lng: 32.6473 },
  { name: "Gweru", lat: -19.4500, lng: 29.8167 },
  { name: "Kwekwe", lat: -18.9281, lng: 29.8147 },
  { name: "Kadoma", lat: -18.3333, lng: 29.9167 },
  { name: "Masvingo", lat: -20.0637, lng: 30.8278 },
  { name: "Chinhoyi", lat: -17.3667, lng: 30.2000 },
  { name: "Marondera", lat: -18.1853, lng: 31.5519 },
  { name: "Bindura", lat: -17.3019, lng: 31.3306 },
  { name: "Chitungwiza", lat: -18.0127, lng: 31.0756 },
  { name: "Victoria Falls", lat: -17.9243, lng: 25.8572 },
];

export const getCity = (name?: string | null) => ZIM_CITIES.find((c) => c.name === name);
