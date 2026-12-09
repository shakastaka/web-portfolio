"use strict";

const CistoPricing = (() => {
  const services = {
    redno: {label:"Redno čiščenje", centsPerMetre:112, minimum:5500, metresPerHour:42, setup:20, recurring:true},
    generalno: {label:"Generalno čiščenje", centsPerMetre:185, minimum:8500, metresPerHour:33, setup:25, recurring:false},
    selitev: {label:"Čiščenje ob selitvi", centsPerMetre:215, minimum:9500, metresPerHour:33, setup:30, recurring:false}
  };
  const rooms = {
    stanovanje: {label:"Stanovanje", surcharge:0},
    hisa: {label:"Hiša", surcharge:8},
    pisarna: {label:"Manjša pisarna", surcharge:12}
  };
  const frequencies = {
    enkrat: {label:"Enkratno", discount:0},
    tedensko: {label:"Vsak teden", discount:15},
    dvotedensko: {label:"Vsaka dva tedna", discount:10},
    mesecno: {label:"Enkrat mesečno", discount:5}
  };
  const extras = {
    pecica: {label:"Notranjost pečice", cents:1800, minutes:35},
    hladilnik: {label:"Notranjost hladilnika", cents:1500, minutes:25},
    stekla: {label:"Notranja okenska stekla", cents:2600, minutes:50}
  };
  const areaRange = {min:15,max:250};
  const validArea = (value) => Number.isInteger(value) && value >= areaRange.min && value <= areaRange.max;

  function estimate(state) {
    if (!validArea(state.area)) return null;
    const service = services[state.service];
    const room = rooms[state.room];
    const frequency = service.recurring ? frequencies[state.frequency] : frequencies.enkrat;
    const chosen = state.extras.map(key => extras[key]);
    const base = state.area * service.centsPerMetre;
    const surcharge = Math.round(base * room.surcharge / 100);
    const discount = Math.round((base + surcharge) * frequency.discount / 100);
    const additional = chosen.reduce((amount,item) => amount + item.cents,0);
    const subtotal = base + surcharge - discount + additional;
    const total = Math.max(service.minimum, subtotal);
    const minutes = Math.ceil((service.setup + state.area * 60 / service.metresPerHour *
      (1 + room.surcharge / 100) + chosen.reduce((time,item) => time + item.minutes,0)) / 15) * 15;
    return {base,surcharge,discount,additional,minimumAdjustment:total-subtotal,total,minutes};
  }

  return {services,rooms,frequencies,extras,areaRange,validArea,estimate};
})();
