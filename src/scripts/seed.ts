import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import mongoose from "mongoose";
import { Vehicle } from "../models/Vehicle";

type VehicleTuple = [
  name: string,
  brand: string,
  type: "Car" | "Bike",
  segment: string,
  priceExShowroom: number,
  fuelType: "Petrol" | "Diesel" | "Electric" | "Hybrid",
  transmission: string,
  engineCC: number,
  powerBhp: number,
  torqueNm: number,
  mileageKmpl: number,
  kerbWeightKg: number,
  summary: string
];

const SEGMENT_IMAGES: Record<string, string> = {
  Hatchback: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80",
  Sedan: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  SUV: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
  EV: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
  Naked: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
  Sport: "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80",
  Cruiser: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
  ADV: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
};

const DATA: VehicleTuple[] = [
  // --- HATCHBACKS (10) ---
  ["Maruti Suzuki Swift ZXi+", "Maruti Suzuki", "Car", "Hatchback", 914000, "Petrol", "Manual", 1197, 80.5, 111.7, 24.8, 925, "Agile city hatchback powered by the new Z-Series 3-cylinder petrol engine."],
  ["Maruti Suzuki Baleno Alpha", "Maruti Suzuki", "Car", "Hatchback", 938000, "Petrol", "Manual", 1197, 88.5, 113, 22.3, 955, "Spacious premium hatchback with a 360-degree camera and heads-up display."],
  ["Maruti Suzuki Fronx Alpha Turbo", "Maruti Suzuki", "Car", "Hatchback", 1288000, "Petrol", "Torque Converter", 998, 98.7, 147.6, 20.0, 1060, "Coupe-styled crossover hatchback with a punchy 1.0L Boosterjet turbo engine."],
  ["Hyundai i20 N Line N8", "Hyundai", "Car", "Hatchback", 1252000, "Petrol", "DCT", 998, 118, 172, 20.2, 1120, "Hot-hatch inspired i20 with stiffer suspension, sporty exhaust, and paddle shifters."],
  ["Tata Altroz Racer R3", "Tata", "Car", "Hatchback", 1099000, "Petrol", "Manual", 1199, 118, 170, 19.3, 1110, "Turbocharged 5-star safety hatchback with ventilated seats and 6-speed manual."],
  ["Tata Tiago EV XZ+ Tech Lux", "Tata", "Car", "Hatchback", 1114000, "Electric", "Automatic", 0, 74, 114, 315, 1235, "Affordable urban electric hatchback with 315 km claimed range and fast charging."],
  ["Citroen C3 Shine Turbo", "Citroen", "Car", "Hatchback", 999000, "Petrol", "Torque Converter", 1199, 108.6, 205, 18.3, 1035, "Plush-riding tallboy hatchback with a lively 1.2L turbo-petrol engine."],
  ["Toyota Glanza V AMT", "Toyota", "Car", "Hatchback", 1000000, "Petrol", "Automatic", 1197, 88.5, 113, 22.9, 960, "Refined city commuter backed by Toyota warranty and strong fuel economy."],
  ["MG Comet EV Exclusive", "MG", "Car", "Hatchback", 914000, "Electric", "Automatic", 0, 41.4, 110, 230, 815, "Ultra-compact 2-door city EV designed for tight urban parking and daily runs."],
  ["Maruti Suzuki Ignis Alpha", "Maruti Suzuki", "Car", "Hatchback", 785000, "Petrol", "Manual", 1197, 81.8, 113, 20.9, 865, "Quirky urban micro-hatch with a peppy 4-cylinder K12 engine and high seating."],

  // --- SEDANS (14) ---
  ["Honda City e:HEV ZX", "Honda", "Car", "Sedan", 2055000, "Hybrid", "CVT", 1498, 125, 253, 27.1, 1280, "Strong-hybrid executive sedan delivering effortless city smoothness and 27+ km/l."],
  ["Honda City ZX Petrol", "Honda", "Car", "Sedan", 1500000, "Petrol", "Manual", 1498, 119, 145, 17.8, 1150, "Classic free-revving i-VTEC sedan with generous rear legroom and ADAS."],
  ["Maruti Suzuki Dzire ZXi+", "Maruti Suzuki", "Car", "Sedan", 1014000, "Petrol", "Automatic", 1197, 80.5, 111.7, 25.7, 960, "5-star GNCAP rated compact sedan with electric sunroof and class-leading mileage."],
  ["Honda Amaze ZX CVT", "Honda", "Car", "Sedan", 1090000, "Petrol", "CVT", 1199, 89, 110, 19.4, 985, "Smooth compact family sedan featuring Level-2 ADAS and refined 4-cylinder engine."],
  ["Hyundai Aura SX(O)", "Hyundai", "Car", "Sedan", 865000, "Petrol", "Manual", 1197, 82, 113.8, 20.5, 965, "Feature-rich compact sedan with a quiet cabin and easy urban drivability."],
  ["Tata Tigor EV XZ+ Lux", "Tata", "Car", "Sedan", 1375000, "Electric", "Automatic", 0, 74, 170, 315, 1235, "Practical electric compact sedan offering a 315 km range and large boot."],
  ["Skoda Superb L&K", "Skoda", "Car", "Sedan", 5400000, "Petrol", "DCT", 1984, 187.7, 320, 15.1, 1615, "Flagship luxury sedan known for limousine-like rear space and strong highway poise."],
  ["Toyota Camry Hybrid", "Toyota", "Car", "Sedan", 4800000, "Hybrid", "CVT", 2487, 227, 221, 25.4, 1645, "Chauffeur-favorite luxury hybrid sedan combining bulletproof reliability with comfort."],
  ["BMW 330Li M Sport", "BMW", "Car", "Sedan", 6260000, "Petrol", "Torque Converter", 1998, 255, 400, 15.4, 1680, "Long-wheelbase 3 Series balancing sharp rear-wheel-drive dynamics with extra legroom."],
  ["Mercedes-Benz C300 AMG Line", "Mercedes-Benz", "Car", "Sedan", 6900000, "Petrol", "Torque Converter", 1999, 255, 400, 16.0, 1710, "Plush luxury sport sedan featuring an S-Class inspired cabin and 48V mild-hybrid tech."],
  ["Audi A4 Technology", "Audi", "Car", "Sedan", 5400000, "Petrol", "DCT", 1984, 201, 320, 17.4, 1560, "Understated German executive sedan with a smooth 2.0L TFSI and Virtual Cockpit."],
  ["BYD Seal Performance AWD", "BYD", "Car", "Sedan", 5300000, "Electric", "Automatic", 0, 523, 670, 580, 2185, "Dual-motor electric sports sedan capable of 0–100 km/h in 3.8 seconds."],
  ["Maruti Suzuki Ciaz Alpha", "Maruti Suzuki", "Car", "Sedan", 1118000, "Petrol", "Manual", 1462, 103, 138, 20.6, 1065, "Spacious, comfortable mid-size sedan with low running and maintenance costs."],
  ["Lexus ES 300h Luxury", "Lexus", "Car", "Sedan", 6970000, "Hybrid", "CVT", 2487, 215, 221, 22.5, 1680, "Whisper-quiet Japanese luxury hybrid sedan with Mark Levinson audio."],

  // --- SUVS & CROSSOVERS (36) ---
  ["Kia Seltos GTX+ Turbo", "Kia", "Car", "SUV", 2037000, "Petrol", "DCT", 1482, 158, 253, 17.9, 1340, "Feature-loaded mid-size SUV with dual curved screens, ADAS, and punchy turbo engine."],
  ["Kia Sonet X-Line Diesel", "Kia", "Car", "SUV", 1575000, "Diesel", "Torque Converter", 1493, 114, 250, 19.0, 1210, "Sub-4m SUV offering a proper 6-speed torque converter paired with a strong diesel."],
  ["Kia Carens X-Line Turbo", "Kia", "Car", "SUV", 1969000, "Petrol", "DCT", 1482, 158, 253, 17.5, 1425, "Spacious 3-row family mover with captain seats and strong highway performance."],
  ["Tata Nexon Fearless+ S", "Tata", "Car", "SUV", 1460000, "Petrol", "DCT", 1199, 118, 170, 17.0, 1240, "5-star rated compact SUV with bold styling, JBL audio, and 7-speed DCA."],
  ["Tata Harrier Fearless+ Dark", "Tata", "Car", "SUV", 2589000, "Diesel", "Torque Converter", 1956, 168, 350, 14.6, 1720, "Road-commanding 5-seater SUV built on Land Rover-derived D8 architecture."],
  ["Tata Safari Accomplished+", "Tata", "Car", "SUV", 2734000, "Diesel", "Torque Converter", 1956, 168, 350, 14.5, 1825, "Flagship 7-seater family SUV with ventilated second-row captain seats and ADAS."],
  ["Tata Punch EV Empowered+", "Tata", "Car", "SUV", 1429000, "Electric", "Automatic", 0, 120, 190, 421, 1360, "Dedicated acti.ev micro-SUV with 421 km claimed range and a front trunk."],
  ["Tata Curvv.ev Empowered+ 55", "Tata", "Car", "SUV", 2199000, "Electric", "Automatic", 0, 165, 215, 585, 1580, "Stylish electric SUV-coupe delivering a 585 km claimed range and 500L boot."],
  ["Mahindra XUV700 AX7L AWD", "Mahindra", "Car", "SUV", 2549000, "Diesel", "Torque Converter", 2184, 182, 450, 15.0, 1960, "Segment-benchmark 7-seater with Sony 3D audio, ADAS, and optional all-wheel drive."],
  ["Mahindra Scorpio-N Z8L 4WD", "Mahindra", "Car", "SUV", 2454000, "Diesel", "Torque Converter", 2184, 172, 400, 14.8, 2030, "Body-on-frame highway cruiser with low-range 4x4 hardware and commanding view."],
  ["Mahindra XUV 3XO AX7L", "Mahindra", "Car", "SUV", 1549000, "Petrol", "Torque Converter", 1197, 129, 230, 18.2, 1275, "Wide sub-4m SUV featuring a panoramic sunroof, Level-2 ADAS, and TGDi power."],
  ["Mahindra BE 6 Pack Three", "Mahindra", "Car", "SUV", 2690000, "Electric", "Automatic", 0, 282, 380, 682, 1950, "Futuristic INGLO-platform electric SUV with 79 kWh battery and rear-wheel drive."],
  ["Mahindra XEV 9e Pack Three", "Mahindra", "Car", "SUV", 3050000, "Electric", "Automatic", 0, 282, 380, 656, 2060, "Flagship triple-screen electric SUV-coupe with Dolby Atmos and 656 km range."],
  ["Maruti Grand Vitara Alpha+ Hybrid", "Maruti Suzuki", "Car", "SUV", 1993000, "Hybrid", "CVT", 1490, 114, 122, 27.9, 1295, "Strong-hybrid mid-size SUV capable of nearly 28 km/l in real-world city traffic."],
  ["Maruti Suzuki Jimny Alpha", "Maruti Suzuki", "Car", "SUV", 1479000, "Petrol", "Torque Converter", 1462, 103, 134, 16.4, 1210, "Lightweight, narrow-bodied 5-door off-roader with AllGrip Pro 4x4 low-range."],
  ["Maruti Suzuki Brezza ZXi+", "Maruti Suzuki", "Car", "SUV", 1414000, "Petrol", "Torque Converter", 1462, 102, 136.8, 19.8, 1185, "No-nonsense 1.5L 4-cylinder compact SUV built for reliability and ease of use."],
  ["Toyota Hyryder V Hybrid", "Toyota", "Car", "SUV", 1999000, "Hybrid", "CVT", 1490, 114, 122, 27.9, 1295, "Self-charging strong hybrid SUV with silent EV-mode city crawling."],
  ["Toyota Fortuner Legender 4x4", "Toyota", "Car", "SUV", 4764000, "Diesel", "Torque Converter", 2755, 201, 500, 10.5, 2180, "Iconic full-size ladder-frame SUV famed for indestructible reliability and resale."],
  ["Toyota Innova Hycross ZX(O)", "Toyota", "Car", "SUV", 3098000, "Hybrid", "CVT", 1987, 184, 188, 23.2, 1685, "Monocoque hybrid MPV-crossover with powered ottoman seats and panoramic roof."],
  ["Skoda Kushaq 1.5 TSI Monte Carlo", "Skoda", "Car", "SUV", 1879000, "Petrol", "DCT", 1498, 148, 250, 18.8, 1295, "Driver-focused compact SUV with crisp steering and 5-star adult/child safety."],
  ["Skoda Kylaq Prestige", "Skoda", "Car", "SUV", 1440000, "Petrol", "Torque Converter", 999, 114, 178, 19.0, 1180, "Sub-4m European SUV bringing solid build quality and turbo-petrol punch under 15L."],
  ["Volkswagen Taigun GT Plus", "Volkswagen", "Car", "SUV", 1974000, "Petrol", "DCT", 1498, 148, 250, 18.6, 1300, "Tightly sprung German SUV with cylinder deactivation and rapid DSG shifts."],
  ["Honda Elevate ZX CVT", "Honda", "Car", "SUV", 1643000, "Petrol", "CVT", 1498, 119, 145, 16.9, 1258, "Cleanly designed SUV with 220 mm ground clearance, 458L boot, and Honda Sensing."],
  ["Hyundai Venue N Line N8", "Hyundai", "Car", "SUV", 1390000, "Petrol", "DCT", 998, 118, 172, 18.3, 1165, "Sporty compact SUV featuring dual-tip exhaust, red accents, and ADAS."],
  ["Hyundai Alcazar Signature", "Hyundai", "Car", "SUV", 2155000, "Petrol", "DCT", 1482, 158, 253, 18.0, 1440, "Plush 6/7-seat family SUV with ventilated first and second-row seats."],
  ["Hyundai Exter SX(O) Connect", "Hyundai", "Car", "SUV", 1043000, "Petrol", "Automatic", 1197, 82, 113.8, 19.2, 955, "City-friendly micro-SUV with factory dashcam, sunroof, and 6 standard airbags."],
  ["Hyundai Ioniq 5", "Hyundai", "Car", "SUV", 4605000, "Electric", "Automatic", 0, 214, 350, 631, 1985, "Retro-modern 800V architecture EV with ultra-fast charging and lounge-like cabin."],
  ["MG Hector Sharp Pro Diesel", "MG", "Car", "SUV", 2224000, "Diesel", "Manual", 1956, 168, 350, 15.5, 1690, "Spacious tech-heavy SUV featuring a massive 14-inch portrait touchscreen."],
  ["MG ZS EV Essence", "MG", "Car", "SUV", 2498000, "Electric", "Automatic", 0, 174, 280, 461, 1610, "Well-sorted family electric SUV with strong performance and panoramic sky roof."],
  ["MG Windsor EV Essence", "MG", "Car", "SUV", 1550000, "Electric", "Automatic", 0, 134, 200, 332, 1510, "Aero-lounge electric CUV with 135-degree reclining rear sofa seats."],
  ["Jeep Compass Model S 4x4", "Jeep", "Car", "SUV", 3241000, "Diesel", "Torque Converter", 1956, 168, 350, 14.9, 1745, "Solidly built American SUV with refined ride quality and genuine 4x4 capability."],
  ["Citroen Basalt Max Turbo", "Citroen", "Car", "SUV", 1383000, "Petrol", "Torque Converter", 1199, 108.6, 205, 18.7, 1170, "Value-focused SUV-coupe offering best-in-class suspension comfort over bad roads."],
  ["Force Gurkha 5-Door", "Force", "Car", "SUV", 1800000, "Diesel", "Manual", 2596, 138, 320, 12.0, 2240, "Hardcore expedition 4x4 with factory snorkel and front/rear mechanical diff locks."],
  ["BYD Atto 3 Superior", "BYD", "Car", "SUV", 3399000, "Electric", "Automatic", 0, 201, 310, 521, 1750, "Blade-battery electric SUV with a rotating screen and snappy 7.3s 0–100 time."],
  ["Audi Q3 Technology", "Audi", "Car", "SUV", 5465000, "Petrol", "DCT", 1984, 187.7, 320, 14.9, 1695, "Compact luxury SUV with Quattro all-wheel drive and crisp German build quality."],
  ["BMW X1 sDrive18d M Sport", "BMW", "Car", "SUV", 5250000, "Diesel", "DCT", 1995, 147.5, 360, 20.3, 1650, "Practical entry-luxury BMW SUV pairing curved displays with strong diesel economy."],

  // --- NAKED / STREET BIKES (17) ---
  ["Yamaha MT-15 V2", "Yamaha", "Bike", "Naked", 173000, "Petrol", "Manual", 155, 18.1, 14.1, 48.0, 141, "Featherweight streetfighter with VVA engine, USD forks, and razor-sharp agility."],
  ["TVS Apache RTR 200 4V", "TVS", "Bike", "Naked", 148000, "Petrol", "Manual", 197.7, 20.5, 17.2, 38.0, 152, "Feature-packed 200cc naked with riding modes and preload-adjustable front forks."],
  ["TVS Apache RTR 310", "TVS", "Bike", "Naked", 267000, "Petrol", "Manual", 312.1, 35.1, 28.7, 30.0, 169, "Tech-loaded street naked featuring cruise control, quickshifter, and climate seat."],
  ["Bajaj Pulsar N250", "Bajaj", "Bike", "Naked", 151000, "Petrol", "Manual", 249.1, 24.1, 21.5, 39.0, 164, "Refined quarter-liter commuter-naked with strong low-end torque and USD forks."],
  ["Bajaj Pulsar NS200", "Bajaj", "Bike", "Naked", 158000, "Petrol", "Manual", 199.5, 24.1, 18.7, 36.0, 158, "High-revving perimeter-frame streetfighter with an aggressive, proven formula."],
  ["KTM 250 Duke", "KTM", "Bike", "Naked", 241000, "Petrol", "Manual", 249.1, 30.5, 25.0, 32.0, 162.8, "Balanced Gen-3 Duke offering quickshifter, TFT dash, and crisp handling."],
  ["KTM 200 Duke", "KTM", "Bike", "Naked", 198000, "Petrol", "Manual", 199.5, 24.6, 19.3, 34.0, 159, "Punchy, rev-happy 200cc naked with trellis frame and Supermoto ABS."],
  ["Triumph Speed 400", "Triumph", "Bike", "Naked", 240000, "Petrol", "Manual", 398.1, 39.5, 37.5, 29.5, 176, "Classy modern-classic roadster with tractable torque and top-tier finish."],
  ["Triumph Speed T4", "Triumph", "Bike", "Naked", 217000, "Petrol", "Manual", 398.1, 30.6, 36.0, 31.0, 180, "Relaxed, torquey sibling of the Speed 400 tuned for effortless city riding."],
  ["Honda CB300R", "Honda", "Bike", "Naked", 240000, "Petrol", "Manual", 286, 30.7, 27.5, 30.0, 146, "Ultra-light 146 kg neo-sports cafe roadster with silky Honda refinement."],
  ["Honda CB300F Flex-Fuel", "Honda", "Bike", "Naked", 170000, "Petrol", "Manual", 293.5, 24.5, 25.9, 32.0, 153, "Value-priced E85 flex-fuel streetfighter with strong mid-range grunt."],
  ["Suzuki Gixxer 250", "Suzuki", "Bike", "Naked", 198000, "Petrol", "Manual", 249, 26.1, 22.2, 36.0, 156, "Oil-cooled Japanese quarter-liter naked praised for linear power and highway stability."],
  ["BMW G 310 R", "BMW", "Bike", "Naked", 290000, "Petrol", "Manual", 313, 33.5, 28.0, 30.0, 164, "Compact German roadster with reverse-inclined engine and accessible ergonomics."],
  ["Kawasaki Z900", "Kawasaki", "Bike", "Naked", 938000, "Petrol", "Manual", 948, 123.6, 98.6, 17.0, 212, "India's favorite inline-four supernaked offering smooth, blistering performance."],
  ["Triumph Street Triple 765 RS", "Triumph", "Bike", "Naked", 1181000, "Petrol", "Manual", 765, 128.2, 80.0, 19.0, 188, "Track-ready triple-cylinder masterpiece with Brembo Stylema brakes and Ohlins rear."],
  ["Ducati Monster", "Ducati", "Bike", "Naked", 1295000, "Petrol", "Manual", 937, 109.4, 93.0, 18.0, 188, "Lightweight Italian L-twin icon with sharp electronics and unmistakable character."],
  ["Yamaha MT-03", "Yamaha", "Bike", "Naked", 460000, "Petrol", "Manual", 321, 41.4, 29.5, 26.0, 167, "High-revving parallel-twin streetfighter imported as a CBU for enthusiasts."],

  // --- SPORT / SUPERSPORT BIKES (11) ---
  ["Yamaha R15 V4 M", "Yamaha", "Bike", "Sport", 198000, "Petrol", "Manual", 155, 18.1, 14.2, 45.0, 141, "Track-focused entry supersport with traction control, quickshifter, and Deltabox frame."],
  ["Yamaha YZF-R3", "Yamaha", "Bike", "Sport", 465000, "Petrol", "Manual", 321, 41.4, 29.5, 25.0, 169, "Rev-happy twin-cylinder sportbike balancing daily comfort with 11,000+ RPM thrills."],
  ["Aprilia RS 457", "Aprilia", "Bike", "Sport", 410000, "Petrol", "Manual", 457, 46.9, 43.5, 25.0, 175, "Aluminum-frame parallel-twin supersport setting the sub-500cc performance benchmark."],
  ["Aprilia Tuono 457", "Aprilia", "Bike", "Sport", 395000, "Petrol", "Manual", 457, 46.9, 43.5, 26.0, 175, "Upright street-sport sibling of the RS 457 with identical twin-cylinder punch."],
  ["KTM RC 390", "KTM", "Bike", "Sport", 321000, "Petrol", "Manual", 373.3, 42.9, 37.0, 26.0, 172, "Sharp corner-carver featuring MotoGP-inspired fairing, cornering ABS, and quickshifter."],
  ["TVS Apache RR 310", "TVS", "Bike", "Sport", 292000, "Petrol", "Manual", 312.2, 37.5, 29.0, 30.0, 174, "Aerodynamic flagship sportbike with winglets, cruise control, and transparent clutch cover."],
  ["Kawasaki Ninja 300", "Kawasaki", "Bike", "Sport", 343000, "Petrol", "Manual", 296, 38.9, 26.1, 28.0, 179, "Timeless parallel-twin sport-tourer loved for buttery smoothness and reliability."],
  ["Kawasaki Ninja 500", "Kawasaki", "Bike", "Sport", 524000, "Petrol", "Manual", 451, 44.7, 42.6, 24.0, 171, "Torquey twin-cylinder sportbike with comfortable clip-ons and effortless highway pace."],
  ["Kawasaki Ninja ZX-6R", "Kawasaki", "Bike", "Sport", 1120000, "Petrol", "Manual", 636, 122.3, 69.0, 16.0, 198, "Pure screaming 636cc inline-four supersport built for track days and canyon roads."],
  ["Suzuki Gixxer SF 250", "Suzuki", "Bike", "Sport", 206000, "Petrol", "Manual", 249, 26.1, 22.2, 36.0, 161, "Comfortable full-faired sport tourer with crisp Japanese build quality."],
  ["BMW G 310 RR", "BMW", "Bike", "Sport", 305000, "Petrol", "Manual", 312.1, 33.5, 27.3, 30.0, 174, "Entry-level BMW sportbike with four ride modes and crisp M-inspired graphics."],

  // --- CRUISER / RETRO BIKES (10) ---
  ["Royal Enfield Classic 350", "Royal Enfield", "Bike", "Cruiser", 225000, "Petrol", "Manual", 349, 20.2, 27.0, 35.0, 195, "Iconic thumper built on the refined J-series platform for unhurried cruising."],
  ["Royal Enfield Hunter 350", "Royal Enfield", "Bike", "Cruiser", 174000, "Petrol", "Manual", 349, 20.2, 27.0, 36.0, 181, "Compact, nimble 17-inch wheel urban roadster with accessible seat height."],
  ["Royal Enfield Meteor 350", "Royal Enfield", "Bike", "Cruiser", 230000, "Petrol", "Manual", 349, 20.2, 27.0, 35.0, 191, "Laid-back feet-forward highway cruiser with Tripper navigation pod."],
  ["Royal Enfield Interceptor 650", "Royal Enfield", "Bike", "Cruiser", 331000, "Petrol", "Manual", 648, 46.8, 52.3, 25.0, 218, "Sweet-sounding 270-degree parallel-twin retro roadster with effortless torque."],
  ["Royal Enfield Continental GT 650", "Royal Enfield", "Bike", "Cruiser", 345000, "Petrol", "Manual", 648, 46.8, 52.3, 25.0, 214, "Classic cafe racer with clip-on bars, sculpted tank, and twin chrome exhausts."],
  ["Royal Enfield Super Meteor 650", "Royal Enfield", "Bike", "Cruiser", 394000, "Petrol", "Manual", 648, 46.3, 52.3, 24.0, 241, "Heavyweight highway cruiser with USD forks and low-slung touring ergonomics."],
  ["Royal Enfield Guerrilla 450", "Royal Enfield", "Bike", "Cruiser", 254000, "Petrol", "Manual", 452, 39.5, 40.0, 29.5, 185, "Punchy roadster sharing the liquid-cooled Sherpa 450 motor in a sharper chassis."],
  ["Honda H'ness CB350 DLX Pro", "Honda", "Bike", "Cruiser", 216000, "Petrol", "Manual", 348.4, 20.8, 30.0, 37.0, 181, "Silky-smooth retro roadster with a deep exhaust note, slip-assist clutch, and HSTC."],
  ["Jawa 42 FJ", "Jawa", "Bike", "Cruiser", 215000, "Petrol", "Manual", 334, 28.7, 29.6, 30.0, 184, "Muscular modern-classic roadster powered by a rev-happy liquid-cooled 334cc engine."],
  ["Harley-Davidson X440 S", "Harley-Davidson", "Bike", "Cruiser", 279000, "Petrol", "Manual", 440, 27.0, 38.0, 32.0, 190.5, "Torquey long-stroke roadster co-developed for India with authentic Harley thump."],

  // --- ADV BIKES (2) ---
  ["Hero XPulse 200 4V Pro", "Hero", "Bike", "ADV", 154000, "Petrol", "Manual", 199.6, 18.9, 17.3, 40.0, 161, "India's most accessible dual-sport with long-travel adjustable suspension and 21-inch front."],
  ["KTM 390 Adventure", "KTM", "Bike", "ADV", 368000, "Petrol", "Manual", 398.7, 45.3, 39.0, 27.0, 182, "Rally-inspired adventure tourer with cruise control, spoked wheels, and 21-inch front."],
];

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seed100() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log("Connected to MongoDB");

  const ops = DATA.map((row) => {
    const [
      name,
      brand,
      type,
      segment,
      priceExShowroom,
      fuelType,
      transmission,
      engineCC,
      powerBhp,
      torqueNm,
      mileageKmpl,
      kerbWeightKg,
      summary,
    ] = row;

    const slug = toSlug(name);
    const imageUrl =
      fuelType === "Electric"
        ? SEGMENT_IMAGES.EV
        : SEGMENT_IMAGES[segment] || SEGMENT_IMAGES.SUV;

    return {
      updateOne: {
        filter: { slug },
        update: {
          $setOnInsert: {
            name,
            slug,
            brand,
            type,
            segment,
            priceExShowroom,
            fuelType,
            transmission,
            specs: { engineCC, powerBhp, torqueNm, mileageKmpl, kerbWeightKg },
            imageUrl,
            summary,
            isPublished: true,
          },
        },
        upsert: true,
      },
    };
  });

  const result = await Vehicle.bulkWrite(ops);
  console.log(
    `Done! Inserted ${result.upsertedCount} new vehicles (${DATA.length - result.upsertedCount} already existed).`
  );

  await mongoose.disconnect();
  process.exit(0);
}

seed100().catch((err) => {
  console.error(err);
  process.exit(1);
});
