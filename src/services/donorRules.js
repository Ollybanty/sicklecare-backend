// to be handled by: Orji Onyinyechi Lilian
// Which donors can be asked. Search and requests both use this.
import { COMPATIBLE_DONORS } from '../utils/constants.js';

// d is donors and u is users. monthsParam is a placeholder like '$4'. Lagos date, not UTC.
export const askableDonorSql = (monthsParam) => `d.is_available
  AND u.is_active
  AND (
    d.last_donated_on IS NULL
    OR d.last_donated_on <= (now() AT TIME ZONE 'Africa/Lagos')::date
                            - make_interval(months => ${monthsParam})
  )`;

export const isCompatible = (patientGroup, donorGroup) =>
  (COMPATIBLE_DONORS[patientGroup] ?? []).includes(donorGroup);
