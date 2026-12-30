// Approx. Telangana district HQ coordinates & pincodes used when owner skips GPS.
const DISTRICT_DEFAULTS = {
  adilabad: { lat: 19.6641, lng: 78.532, pincode: '504001' },
  bhadradrikothagudem: { lat: 17.5515, lng: 80.6197, pincode: '507101' },
  hanumakonda: { lat: 18.0086, lng: 79.5584, pincode: '506001' },
  hanamkonda: { lat: 18.0086, lng: 79.5584, pincode: '506001' },
  hyderabad: { lat: 17.385, lng: 78.4867, pincode: '500001' },
  jagtial: { lat: 18.7895, lng: 78.912, pincode: '505327' },
  jagitial: { lat: 18.7895, lng: 78.912, pincode: '505327' },
  jangaon: { lat: 17.7219, lng: 79.1525, pincode: '506167' },
  jayashankarbhupalpally: { lat: 18.4357, lng: 79.8632, pincode: '506169' },
  jogulambagadwal: { lat: 16.2335, lng: 77.8013, pincode: '509125' },
  kamareddy: { lat: 18.3204, lng: 78.3401, pincode: '503111' },
  karimnagar: { lat: 18.4386, lng: 79.1288, pincode: '505001' },
  khammam: { lat: 17.2473, lng: 80.1514, pincode: '507001' },
  komarambheem: { lat: 19.3656, lng: 79.2869, pincode: '504293' },
  komarambheemasifabad: { lat: 19.3656, lng: 79.2869, pincode: '504293' },
  mahabubabad: { lat: 17.5973, lng: 80.0022, pincode: '506101' },
  mahabubnagar: { lat: 16.7488, lng: 77.9849, pincode: '509001' },
  mahbubnagar: { lat: 16.7488, lng: 77.9849, pincode: '509001' },
  mancherial: { lat: 18.8755, lng: 79.4443, pincode: '504208' },
  medak: { lat: 18.0462, lng: 78.2608, pincode: '502110' },
  medchalmalkajgiri: { lat: 17.6297, lng: 78.4814, pincode: '501401' },
  medchal: { lat: 17.6297, lng: 78.4814, pincode: '501401' },
  mulugu: { lat: 18.1924, lng: 79.9403, pincode: '506343' },
  nagarkurnool: { lat: 16.4847, lng: 78.3216, pincode: '509209' },
  nalgonda: { lat: 17.0575, lng: 79.269, pincode: '508001' },
  narayanpet: { lat: 16.7453, lng: 77.4959, pincode: '509210' },
  nirmal: { lat: 19.0964, lng: 78.343, pincode: '504106' },
  nizamabad: { lat: 18.6725, lng: 78.0941, pincode: '503001' },
  peddapalli: { lat: 18.6156, lng: 79.3736, pincode: '505172' },
  rajannasircilla: { lat: 18.3877, lng: 78.8124, pincode: '505301' },
  rangareddy: { lat: 17.1856, lng: 78.6478, pincode: '501510' },
  sangareddy: { lat: 17.614, lng: 78.0816, pincode: '502001' },
  siddipet: { lat: 18.1019, lng: 78.8521, pincode: '502103' },
  suryapet: { lat: 17.1415, lng: 79.6236, pincode: '508213' },
  vikarabad: { lat: 17.3385, lng: 77.904, pincode: '501101' },
  wanaparthy: { lat: 16.3612, lng: 78.0628, pincode: '509103' },
  warangal: { lat: 17.9689, lng: 79.5941, pincode: '506002' },
  warangalrural: { lat: 17.9689, lng: 79.5941, pincode: '506002' },
  warangalurban: { lat: 18.0086, lng: 79.5584, pincode: '506001' },
  yadadribhuvanagiri: { lat: 17.5112, lng: 78.8888, pincode: '508116' }
};

export function getTelanganaDistrictDefault(districtName) {
  const key = String(districtName || '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  return DISTRICT_DEFAULTS[key] || { lat: 17.385, lng: 78.4867, pincode: '500001' };
}
