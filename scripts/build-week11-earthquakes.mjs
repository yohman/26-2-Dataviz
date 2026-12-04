// Usage: node scripts/build-week11-earthquakes.mjs /path/to/usgs-source.json
import {readFileSync,writeFileSync} from 'node:fs';

const raw=JSON.parse(readFileSync(process.argv[2],'utf8'));
const query='https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2025-06-21&endtime=2025-07-16&minlatitude=26&maxlatitude=45&minlongitude=126&maxlongitude=146&minmagnitude=4.5&eventtype=earthquake&orderby=time-asc';
const features=raw.features.map(({id,geometry,properties})=>{
  const [longitude,latitude,depth_km]=geometry.coordinates;
  const magnitude=properties.mag;
  if(![longitude,latitude,depth_km,magnitude].every(Number.isFinite))throw new Error(`Incomplete event: ${id}`);
  return {type:'Feature',id,geometry:{type:'Point',coordinates:[longitude,latitude]},properties:{
    magnitude,depth_km,place:properties.place,time_utc:new Date(properties.time).toISOString(),event_id:id
  }};
});
if(!features.length||features.length!==new Set(features.map(f=>f.id)).size)throw new Error('Expected distinct earthquake events');
const data={type:'FeatureCollection',metadata:{source:'USGS Earthquake Hazards Program',query,from_utc:'2025-06-21T00:00:00Z',until_utc:'2025-07-16T00:00:00Z',min_magnitude:4.5,bounds:[126,26,146,45],count:features.length},features};
writeFileSync(new URL('../data/japan-earthquakes-week11.geojson',import.meta.url),JSON.stringify(data,null,2)+'\n');
