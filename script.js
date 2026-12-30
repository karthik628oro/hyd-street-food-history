/* ==========================================================================
   Dastarkhwan of the Deccan — Pure Vanilla JavaScript
   Interactive Dish Archive, Walking Trails Map, Potli Spice Desk,
   Saved Tasting List & The Bawarchi Guide Chatbot
   Equal Credit: CMR School, Kundapally & Oro · Powered by Oroindia.com
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_SAVED = "deccan_saved_dishes_v1";
  var STORAGE_NOTES = "deccan_reader_notes_v1";

  /* ------------------------------------------------------------------------
     Safe Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function readStorage(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* Ignore storage quota or private browsing errors gracefully */
    }
  }

  /* ------------------------------------------------------------------------
     Custom Inline SVG Motifs for Typographic Specimen Plates (slots 5-9)
     ------------------------------------------------------------------------ */
  var MOTIFS = {
    arch: '<svg class="dish-plate__motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 56 V32 C12 20 26 12 32 6 C38 12 52 20 52 32 V56" /><path d="M22 56 V36 C22 28 28 22 32 18 C36 22 42 28 42 36 V56" /><line x1="6" y1="56" x2="58" y2="56" /></svg>',
    pot: '<svg class="dish-plate__motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 30 H48 C50 42 44 52 32 52 C20 52 14 42 16 30 Z" /><path d="M20 30 C20 24 25 22 32 22 C39 22 44 24 44 30" /><path d="M26 16 C26 12 29 11 29 8" /><path d="M36 16 C36 12 39 11 39 8" /></svg>',
    stone: '<svg class="dish-plate__motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="10,40 24,26 54,28 48,46 18,48" /><path d="M22 20 C22 15 26 14 26 9" /><path d="M34 19 C34 14 38 13 38 8" /><path d="M44 21 C44 16 48 15 48 10" /></svg>',
    leaf: '<svg class="dish-plate__motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 50 C14 26 30 12 52 12 C52 34 38 50 16 50 Z" /><path d="M16 50 L42 24" /><path d="M28 38 L28 24" /><path d="M32 34 L44 34" /></svg>',
    cup: '<svg class="dish-plate__motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 24 H42 V38 C42 46 36 50 28 50 C20 50 14 46 14 38 Z" /><path d="M42 28 H47 C51 28 53 31 53 34 C53 38 50 40 46 40 H42" /><line x1="12" y1="54" x2="44" y2="54" /><path d="M24 18 C24 14 27 12 27 9" /><path d="M33 18 C33 14 36 12 36 9" /></svg>'
  };

  /* ------------------------------------------------------------------------
     Curated Dish Catalog (9 Iconic Hyderabad Street Dishes)
     ------------------------------------------------------------------------ */
  var DISHES = [
    {
      id: "dum-biryani",
      plate: "Plate 02",
      name: "Kachchi Gosht Dum Biryani",
      subtitle: "Saffron basmati sealed over spiced meat",
      category: "royal",
      categoryLabel: "Royal Legacy",
      era: "c. 1730s",
      hood: "Charminar & Old City",
      time: "12:30 – 15:00 & 19:30 – 22:30",
      price: "Rs. 220 – 360",
      veg: false,
      spice: "Medium · Aromatic",
      spices: ["Saffron", "Shahi Jeera", "Green Cardamom", "Birista", "Mint"],
      image: "src/assets/images/dish_dum_biryani_1798613509173.jpg",
      imageAlt: "Authentic Hyderabadi Dum Biryani in a hammered copper vessel with mirchi ka salan and raita",
      excerpt: "Raw marinated meat and parboiled long-grain rice steam together beneath a dough seal until saffron, mint, and fried onions perfume every grain.",
      story: "Perfected inside the Asaf Jahi kitchens, Hyderabad’s signature Kachchi biryani differs from northern pakki styles by cooking uncooked spiced meat directly under layers of fragrant rice. Sealed in heavy copper degs with wheat dough (parda) and glowing coals above and below, it moved from royal wedding feasts into laneside eateries around Gulzar Houz and Charminar. Always pair it with tangy peanut-sesame Mirchi ka Salan and cool burhani or onion raita."
    },
    {
      id: "irani-chai-osmania",
      plate: "Plate 03",
      name: "Irani Chai & Osmania Biscuit",
      subtitle: "Slow-simmered dum tea & crisp salt-sweet biscuits",
      category: "dawn",
      categoryLabel: "Dawn & Chai",
      era: "c. 1900s",
      hood: "Abids, Nampally & Old City",
      time: "06:30 – 11:00 & 16:00 – 19:00",
      price: "Rs. 25 – 60",
      veg: true,
      spice: "Mild · Sweet & Creamy",
      spices: ["Green Cardamom", "Cinnamon", "Clove", "Saffron Note"],
      image: "src/assets/images/dish_irani_chai_osmania_1798613507807.jpg",
      imageAlt: "Creamy Irani chai beside warm stacked Osmania biscuits on a vintage marble table",
      excerpt: "Thickened buffalo milk meets concentrated tea liquor brewed under a lid, poured beside warm crumbly biscuits named after the seventh Nizam.",
      story: "Early twentieth-century immigrants from Persia opened corner cafes furnished with bentwood chairs, wall mirrors, and marble tables. Unlike brisk roadside cutting chai, Irani tea separates tea dust and milk: the decoction brews gently in a sealed brass urn while milk reduces for hours until silky and sweet. Osmania biscuits—soft at the centre, faintly salty at the edge—were created in the same era as a nourishing teatime companion."
    },
    {
      id: "haleem",
      plate: "Plate 04",
      name: "Hyderabadi Haleem",
      subtitle: "Slow-pounded wheat, lentil & spiced stew",
      category: "sweet",
      categoryLabel: "Sweets & Slow-Cooked",
      era: "18th Century · GI Tagged",
      hood: "Pathergatti, Tolichowki & Begum Bazar",
      time: "17:00 – 23:30 (Peak in Ramzan)",
      price: "Rs. 180 – 280",
      veg: false,
      spice: "Mild-Medium · Rich & Nutty",
      spices: ["Black Pepper", "Rose Petals", "Shahi Jeera", "Saffron", "Ghee"],
      image: "src/assets/images/dish_haleem_brass_1798613508941.jpg",
      imageAlt: "Rich velvety Hyderabadi Haleem in a brass bowl topped with fried onions, cashews, rose petals, and lime",
      excerpt: "Cracked wheat, four lentils, spices, and slow-cooked meat pounded for up to twelve hours in wood-fired brick kilns until glossy and elastic.",
      story: "Rooted in Arabian harees brought to the Deccan during the Nizam era, Hyderabadi cooks transformed the porridge by adding local lentils, green chillies, cardamom, rose petals, and golden ghee. Finished with crisp birista onions, toasted cashews, and a sharp squeeze of lime, true haleem is earned through ghotna—hours of steady pounding with long wooden mallets over gentle ember heat."
    },
    {
      id: "mirchi-lukhmi",
      plate: "Plate 05",
      name: "Lukhmi & Mirchi Bajji",
      subtitle: "Square flaky pastry & stuffed chilli fritters",
      category: "snack",
      categoryLabel: "Street Snacks",
      era: "19th Century",
      hood: "Charminar, Barkas & Malakpet",
      time: "16:00 – 20:30",
      price: "Rs. 40 – 90",
      veg: false,
      spice: "Medium-High · Crisp & Tangy",
      spices: ["Tamarind", "Ajwain", "Guntur Chilli", "Mint", "Roasted Peanut"],
      image: "src/assets/images/dish_mirchi_lukhmi_1798613509840.jpg",
      imageAlt: "Golden diamond Lukhmi pastries and halved Mirchi Bajji with peanut tamarind chutney",
      excerpt: "Two evening icons on one brass tray: Hyderabad’s square yogurt-dough pastry alongside batter-fried green chillies stuffed with sour spice.",
      story: "Lukhmi is Hyderabad’s answer to the triangular samosa—typically cut into crisp flat squares using tender flour dough enriched with yogurt and stuffed with finely spiced keema (vegetarian potato-paneer versions are also common at bakeries). Beside it stands Mirchi Bajji, mild large green chillies slit, stuffed with ajwain and tamarind paste, dipped in spiced gram batter, and fried golden for rainy afternoons and bazaar strolls."
    },
    {
      id: "pathar-ka-gosht",
      plate: "Plate 06",
      name: "Pathar ka Gosht",
      subtitle: "Granite-seared spiced meat medallions",
      category: "royal",
      categoryLabel: "Royal Legacy",
      era: "c. 1820s",
      hood: "Madina, Bade Miyan & Old City",
      time: "18:30 – 23:30",
      price: "Rs. 240 – 380",
      veg: false,
      spice: "Medium · Smoky & Mineral",
      spices: ["Dagad Phool", "Kebab Chini", "Black Pepper", "Ghee"],
      plateStyle: "dish-plate--clove",
      motif: "stone",
      excerpt: "Paper-thin marinated slices roasted directly on a two-inch slab of hot black Deccan granite over steady charcoal embers.",
      story: "Instead of skewers, Old City cooks heat a thick local granite slab until it holds an even, radiant warmth. Meat tenderized with raw papaya, black stone flower (dagad phool), and fried onion paste sizzles slowly on stone brushed with ghee. The result is lightly charred at the edges yet remarkably soft inside—classic late-evening fare shared with thin rumali roti and pickled onions."
    },
    {
      id: "punugulu-bandi-dosa",
      plate: "Plate 07",
      name: "Bandi Ghee Dosa & Punugulu",
      subtitle: "Crisp pushcart dosas & golden lentil puffs",
      category: "dawn",
      categoryLabel: "Dawn & Chai",
      era: "1970s – Present",
      hood: "Begum Bazar, Nampally & Abids",
      time: "04:30 – 09:30",
      price: "Rs. 45 – 100",
      veg: true,
      spice: "Medium · Buttery & Crisp",
      spices: ["Cumin", "Green Chilli", "Curry Leaf", "Ginger", "Sesame"],
      plateStyle: "dish-plate--pistachio",
      motif: "leaf",
      excerpt: "Before sunrise, wooden pushcarts turn fermented rice batter into butter-crisp dosas and lacy punugulu served with fiery ginger and peanut chutneys.",
      story: "Hyderabad’s pushcart (bandi) breakfast culture bridges Telangana and coastal Andhra traditions inside the bustling wholesale lanes of Begum Bazar and Nampally. Thick cast-iron griddles roast upma-stuffed or butter-slicked dosas alongside crisp round punugulu dropped fresh into oil. Students, market porters, and night-shift workers stand shoulder to shoulder as steam rises in the cool morning air."
    },
    {
      id: "qubani-ka-meetha",
      plate: "Plate 08",
      name: "Qubani ka Meetha",
      subtitle: "Stewed dried apricots with malai cream",
      category: "sweet",
      categoryLabel: "Sweets & Slow-Cooked",
      era: "18th Century",
      hood: "Charminar, Tolichowki & Jubilee Hills",
      time: "13:00 – 22:30",
      price: "Rs. 90 – 160",
      veg: true,
      spice: "Sweet · Tart & Floral",
      spices: ["Cardamom", "Apricot Kernel", "Rose Water", "Saffron"],
      plateStyle: "dish-plate--saffron",
      motif: "cup",
      excerpt: "Sun-dried Hunza and Kashmiri apricots simmered slowly into a glossy amber compote, crowned with thick clotted cream or custard.",
      story: "Few desserts show Hyderabad’s Central Asian lineage more clearly than Qubani ka Meetha. Dried apricots are soaked overnight and coaxed down with a light sugar syrup until deeply jewel-toned and tangy. Traditionally, cooks crack open the apricot pits to scatter sweet almond-like kernels across the top before serving warm over chilled malai."
    },
    {
      id: "double-ka-meetha",
      plate: "Plate 09",
      name: "Double ka Meetha",
      subtitle: "Saffron-soaked bread pudding & toasted nuts",
      category: "sweet",
      categoryLabel: "Sweets & Slow-Cooked",
      era: "c. 1800s",
      hood: "Old City & Wedding Dastarkhwans",
      time: "13:00 – 22:00",
      price: "Rs. 80 – 150",
      veg: true,
      spice: "Sweet · Rich & Cardamom",
      spices: ["Saffron", "Green Cardamom", "Rose Water", "Pistachio"],
      plateStyle: "dish-plate--pomegranate",
      motif: "arch",
      excerpt: "Crisp golden milk-bread slices steeped in cardamom-saffron rabri and topped with slivered almonds, pistachios, and delicate dried petals.",
      story: "Its playful name comes from ‘double roti’—the local term for fluffy leavened milk bread that rises to twice its size when baked. Slices fried gently in ghee absorb thickened milk scented with green cardamom and saffron threads. Unlike soggy puddings, a finely made street-corner serving holds a faint toasted edge under velvety cream."
    },
    {
      id: "mirchi-ka-salan",
      plate: "Plate 10",
      name: "Mirchi ka Salan & Baghara Rice",
      subtitle: "Nutty sesame-peanut gravy with fragrant rice",
      category: "snack",
      categoryLabel: "Street Snacks",
      era: "17th Century",
      hood: "Old City Messes & Home Kitchens",
      time: "12:00 – 15:30 & 19:00 – 22:00",
      price: "Rs. 110 – 180",
      veg: true,
      spice: "Medium · Nutty & Tangy",
      spices: ["Roasted Peanut", "Sesame", "Tamarind", "Fenugreek", "Curry Leaf"],
      plateStyle: "dish-plate--clove",
      motif: "pot",
      excerpt: "Long mild green peppers simmered in a rich roasted peanut, white sesame, dry coconut, and tamarind sauce alongside ghee-tempered whole-spice rice.",
      story: "Even though Mirchi ka Salan is famous beside biryani, Old City lunches celebrate it with humble Baghara Khana—long-grain rice gently perfumed with bay leaf, shahi jeera, and caramelized onion. The sauce represents the soul of Deccani vegetarian cooking: sourness from ripe tamarind, nuttiness from sesame and peanuts, and aromatic heat from whole blistered chillies."
    }
  ];

  /* ------------------------------------------------------------------------
     Walking Food Trails Data (trails.html)
     ------------------------------------------------------------------------ */
  var TRAILS = {
    dawn: {
      title: "Route I: Dawn Chai & Bandis",
      window: "06:30 – 09:30",
      distance: "2.8 km",
      duration: "2.5 hrs",
      color: "#8f4f05",
      stops: [
        {
          id: "dawn-1",
          code: "01",
          name: "Nampally Morning Chai Corner",
          hood: "Nampally Station Road",
          time: "06:30",
          x: 138,
          y: 108,
          dishId: "irani-chai-osmania",
          desc: "Begin as shutters lift with creamy Irani dum chai poured straight into porcelain saucers and warm, faintly salty Osmania biscuits fresh from the first oven tray."
        },
        {
          id: "dawn-2",
          code: "02",
          name: "Abids Heritage Bakery Walk",
          hood: "Abids Circle",
          time: "07:20",
          x: 268,
          y: 96,
          dishId: "irani-chai-osmania",
          desc: "Pause under old timber verandahs to inspect tie biscuits, dilkhush sweet puffs, and flaky vegetable khari while watching the morning newspaper crowd settle in."
        },
        {
          id: "dawn-3",
          code: "03",
          name: "Begum Bazar Tiffin Bandis",
          hood: "Begum Bazar",
          time: "08:15",
          x: 195,
          y: 192,
          dishId: "punugulu-bandi-dosa",
          desc: "Follow the hiss of cast-iron griddles for crisp ghee dosas and golden punugulu dipped into spicy ginger, coconut, and roasted peanut chutneys."
        },
        {
          id: "dawn-4",
          code: "04",
          name: "Afzal Gunj River Bridge View",
          hood: "Nayapul Crossing",
          time: "09:10",
          x: 295,
          y: 238,
          dishId: "mirchi-ka-salan",
          desc: "Cross the Musi River with morning light on the old domes, finishing the walk near wholesale spice sacks and early lunch messes preparing baghara khana."
        }
      ]
    },
    heritage: {
      title: "Route II: Old City Royal Loop",
      window: "12:30 – 16:30",
      distance: "2.2 km",
      duration: "3 hrs",
      color: "#7e2230",
      stops: [
        {
          id: "her-1",
          code: "01",
          name: "Pathergatti Arcade Lunch",
          hood: "Pathergatti",
          time: "12:30",
          x: 288,
          y: 284,
          dishId: "dum-biryani",
          desc: "Arrive right as the midday copper degs are unsealed. Share a plate of Kachchi Gosht Dum Biryani alongside mirchi ka salan and cool burhani raita."
        },
        {
          id: "her-2",
          code: "02",
          name: "Gulzar Houz Fountain Lane",
          hood: "Charminar North",
          time: "13:50",
          x: 342,
          y: 300,
          dishId: "double-ka-meetha",
          desc: "Stroll beneath the granite arches toward classic sweet stalls serving warm saffron Double ka Meetha and tart Qubani ka Meetha topped with thick malai."
        },
        {
          id: "her-3",
          code: "03",
          name: "Laad Bazaar Evening Pastry Stop",
          hood: "Laad Bazaar",
          time: "15:10",
          x: 238,
          y: 332,
          dishId: "mirchi-lukhmi",
          desc: "Between bangle workshops and pearl shops, pick up diamond-cut flaky Lukhmi pastries and fresh mint-lime soda to reset your palate."
        },
        {
          id: "her-4",
          code: "04",
          name: "Charminar Tea Terrace",
          hood: "Charminar East",
          time: "16:10",
          x: 382,
          y: 328,
          dishId: "irani-chai-osmania",
          desc: "End the royal loop facing the four minarets with a quiet cup of cardamom-scented Irani chai as lanterns slowly switch on."
        }
      ]
    },
    evening: {
      title: "Route III: Bazaar Dusk & Sweets",
      window: "17:00 – 21:30",
      distance: "3.1 km",
      duration: "3.5 hrs",
      color: "#235037",
      stops: [
        {
          id: "eve-1",
          code: "01",
          name: "Mozamjahi Market Dusk Stalls",
          hood: "Mozamjahi Market",
          time: "17:00",
          x: 392,
          y: 162,
          dishId: "mirchi-lukhmi",
          desc: "Watch the historic granite market courtyard glow golden while tasting crisp batter-fried Mirchi Bajji stuffed with ajwain and tangy tamarind paste."
        },
        {
          id: "eve-2",
          code: "02",
          name: "Madina Crossing Bhatti",
          hood: "Madina",
          time: "18:30",
          x: 308,
          y: 266,
          dishId: "haleem",
          desc: "Pause beside brick kilns where wooden mallets finish velvet-smooth Haleem, crowned with sizzling ghee, cashews, birista onions, and lime."
        },
        {
          id: "eve-3",
          code: "03",
          name: "Charminar Granite Grill",
          hood: "Old City",
          time: "19:50",
          x: 348,
          y: 338,
          dishId: "pathar-ka-gosht",
          desc: "Sample smoky Pathar ka Gosht lifted straight from heated black granite slabs with thin rumali roti and crisp pickled onions."
        },
        {
          id: "eve-4",
          code: "04",
          name: "Pathergatti Dessert Finale",
          hood: "Pathergatti",
          time: "21:00",
          x: 245,
          y: 298,
          dishId: "qubani-ka-meetha",
          desc: "Close the evening under glowing shop signs with chilled cream poured generously over stewed amber apricot Qubani ka Meetha."
        }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     Deccani Spice Ledger Data (spices.html)
     ------------------------------------------------------------------------ */
  var SPICES = [
    {
      id: "saffron",
      code: "Sp. 01",
      name: "Saffron",
      local: "Kesar / Zafran",
      role: "fragrant",
      roleLabel: "Floral & Sweet",
      color: "#b85d08",
      aroma: 95,
      earth: 25,
      heat: 10,
      note: "Steeped in warm milk to stain alternating layers of basmati rice and add honeyed perfume to royal sweets.",
      dishes: ["Kachchi Gosht Dum Biryani", "Double ka Meetha", "Qubani ka Meetha", "Hyderabadi Haleem"]
    },
    {
      id: "cardamom",
      code: "Sp. 02",
      name: "Green Cardamom",
      local: "Hari Elaichi",
      role: "fragrant",
      roleLabel: "Floral & Sweet",
      color: "#4a7347",
      aroma: 90,
      earth: 30,
      heat: 15,
      note: "The bridge between savoury and sweet: crushed gently into Irani chai, dum rice, and milk-soaked bread puddings.",
      dishes: ["Irani Chai & Osmania Biscuit", "Kachchi Gosht Dum Biryani", "Double ka Meetha", "Qubani ka Meetha"]
    },
    {
      id: "shahi-jeera",
      code: "Sp. 03",
      name: "Royal Caraway",
      local: "Shahi Jeera",
      role: "earthy",
      roleLabel: "Earthy & Smoky",
      color: "#5f4c39",
      aroma: 72,
      earth: 85,
      heat: 25,
      note: "Finer, sweeter, and smokier than everyday cumin; bloomed in hot ghee for baghara rice and layered biryani marinades.",
      dishes: ["Kachchi Gosht Dum Biryani", "Mirchi ka Salan & Baghara Rice", "Hyderabadi Haleem"]
    },
    {
      id: "dagad-phool",
      code: "Sp. 04",
      name: "Black Stone Flower",
      local: "Dagad Phool / Kalpasi",
      role: "earthy",
      roleLabel: "Earthy & Smoky",
      color: "#3f3b37",
      aroma: 68,
      earth: 98,
      heat: 15,
      note: "A wild dried lichen prized across the Deccan for its unmistakable mossy, rain-on-stone smokiness on granite grills.",
      dishes: ["Pathar ka Gosht", "Kachchi Gosht Dum Biryani", "Mirchi ka Salan & Baghara Rice"]
    },
    {
      id: "star-anise",
      code: "Sp. 05",
      name: "Star Anise",
      local: "Badiyan / Anasphool",
      role: "fragrant",
      roleLabel: "Floral & Sweet",
      color: "#7a4424",
      aroma: 88,
      earth: 50,
      heat: 20,
      note: "Contributes soft liquorice sweetness inside muslin potli pouches steeped quietly into slow-cooked broths and biryanis.",
      dishes: ["Kachchi Gosht Dum Biryani", "Hyderabadi Haleem", "Irani Chai & Osmania Biscuit"]
    },
    {
      id: "guntur-chilli",
      code: "Sp. 06",
      name: "Guntur Red Chilli",
      local: "Lal Mirch",
      role: "heat",
      roleLabel: "Warmth & Heat",
      color: "#8c222e",
      aroma: 45,
      earth: 40,
      heat: 95,
      note: "Brings luminous crimson color and bright regional Deccan warmth—always tempered by tangy tamarind or cooling yogurt.",
      dishes: ["Lukhmi & Mirchi Bajji", "Mirchi ka Salan & Baghara Rice", "Bandi Ghee Dosa & Punugulu"]
    },
    {
      id: "cinnamon",
      code: "Sp. 07",
      name: "Cinnamon Bark",
      local: "Dalchini",
      role: "fragrant",
      roleLabel: "Floral & Sweet",
      color: "#8a522c",
      aroma: 84,
      earth: 58,
      heat: 42,
      note: "Adds rounded woody warmth to both Irani cafe tea kettles and rich festive rice dishes without sharp bite.",
      dishes: ["Irani Chai & Osmania Biscuit", "Kachchi Gosht Dum Biryani", "Hyderabadi Haleem"]
    },
    {
      id: "pepper",
      code: "Sp. 08",
      name: "Black Peppercorn",
      local: "Kali Mirch",
      role: "heat",
      roleLabel: "Warmth & Heat",
      color: "#2b2521",
      aroma: 60,
      earth: 76,
      heat: 82,
      note: "The backbone of Hyderabadi haleem and slow-simmered marag—delivering lingering aromatic heat rather than sudden burn.",
      dishes: ["Hyderabadi Haleem", "Pathar ka Gosht", "Lukhmi & Mirchi Bajji"]
    }
  ];

  var POTLI_PRESETS = {
    biryani: ["saffron", "cardamom", "shahi-jeera", "star-anise"],
    haleem: ["pepper", "cinnamon", "shahi-jeera", "saffron"],
    chai: ["cardamom", "cinnamon", "star-anise"]
  };

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  var savedIds = readStorage(STORAGE_SAVED, []);
  if (!Array.isArray(savedIds)) savedIds = [];

  var dishFilter = "all";
  var vegOnly = false;
  var activeTrailKey = "dawn";
  var activeStopId = null;
  var spiceRoleFilter = "all";
  var selectedSpices = ["saffron", "cardamom", "shahi-jeera"];

  /* ------------------------------------------------------------------------
     Utilities: Dish Lookup & Saved List Persistence
     ------------------------------------------------------------------------ */
  function findDish(id) {
    for (var i = 0; i < DISHES.length; i += 1) {
      if (DISHES[i].id === id) return DISHES[i];
    }
    return null;
  }

  function isSaved(id) {
    return savedIds.indexOf(id) !== -1;
  }

  function toggleSaved(id) {
    var dish = findDish(id);
    if (!dish) return;
    var idx = savedIds.indexOf(id);
    if (idx === -1) {
      savedIds.push(id);
      showToast("Saved " + dish.name + " to your tasting list.");
    } else {
      savedIds.splice(idx, 1);
      showToast("Removed " + dish.name + " from your list.");
    }
    writeStorage(STORAGE_SAVED, savedIds);
    updateSavedUI();
  }

  function updateSavedUI() {
    var countEls = document.querySelectorAll("[data-saved-count]");
    for (var i = 0; i < countEls.length; i += 1) {
      countEls[i].textContent = "(" + savedIds.length + ")";
    }

    var saveButtons = document.querySelectorAll("[data-save-dish]");
    for (var j = 0; j < saveButtons.length; j += 1) {
      var btn = saveButtons[j];
      var id = btn.getAttribute("data-save-dish");
      var saved = isSaved(id);
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
      btn.textContent = saved ? "Saved" : "Save";
    }

    renderSavedDrawer();
  }

  function renderSavedDrawer() {
    var body = document.getElementById("savedListBody");
    if (!body) return;

    if (savedIds.length === 0) {
      body.innerHTML =
        '<p style="color: var(--ink-muted); font-size: 0.94rem; line-height: 1.6;">' +
        "Your tasting list is currently empty. Click <strong>Save</strong> on any dish card or trail stop to keep a personal shortlist across all four pages." +
        "</p>";
      return;
    }

    var html = '<ul class="saved-list">';
    for (var i = 0; i < savedIds.length; i += 1) {
      var dish = findDish(savedIds[i]);
      if (!dish) continue;
      html +=
        '<li class="saved-item">' +
          '<div>' +
            '<p class="saved-item__title">' + escapeHtml(dish.name) + "</p>" +
            '<span class="saved-item__meta">' + escapeHtml(dish.hood) + " &middot; " + escapeHtml(dish.price) + "</span>" +
          "</div>" +
          '<button type="button" class="btn btn--ghost btn--small" data-remove-saved="' + escapeHtml(dish.id) + '">Remove</button>' +
        "</li>";
    }
    html += "</ul>";
    body.innerHTML = html;

    var removeBtns = body.querySelectorAll("[data-remove-saved]");
    for (var k = 0; k < removeBtns.length; k += 1) {
      removeBtns[k].addEventListener("click", function () {
        toggleSaved(this.getAttribute("data-remove-saved"));
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Reading Progress, Image Fallback & Mobile Nav
     ------------------------------------------------------------------------ */
  function initReadingProgress() {
    var bar = document.getElementById("readingProgress");
    if (!bar) return;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initImageFallbacks() {
    var imgs = document.querySelectorAll(".photo-frame img");
    for (var i = 0; i < imgs.length; i += 1) {
      (function (img) {
        function markBroken() {
          if (img.parentElement) img.parentElement.classList.add("is-broken");
        }
        img.addEventListener("error", markBroken);
        if (img.complete && img.naturalWidth === 0) markBroken();
      })(imgs[i]);
    }
  }

  function initMobileNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.getElementById("mobileNav");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /* ------------------------------------------------------------------------
     Dish Visual Block Builder (photo or custom typographic specimen plate)
     ------------------------------------------------------------------------ */
  function buildDishVisualHtml(dish) {
    if (dish.image) {
      return (
        '<div class="photo-frame dish-card__media">' +
          '<img src="' + escapeHtml(dish.image) + '" alt="' + escapeHtml(dish.imageAlt || dish.name) + '" referrerpolicy="no-referrer" loading="lazy" />' +
          '<div class="photo-fallback" aria-hidden="true">' +
            "<span>" + escapeHtml(dish.plate) + "</span>" +
            "<small>" + escapeHtml(dish.name) + "</small>" +
          "</div>" +
        "</div>"
      );
    }
    var styleClass = dish.plateStyle || "dish-plate--clove";
    var motifSvg = MOTIFS[dish.motif] || MOTIFS.arch;
    return (
      '<div class="dish-plate ' + escapeHtml(styleClass) + '">' +
        "<div>" +
          '<span class="dish-plate__index">' + escapeHtml(dish.plate) + " &middot; " + escapeHtml(dish.era) + "</span>" +
          '<h3 class="dish-plate__name">' + escapeHtml(dish.name) + "</h3>" +
          '<p class="dish-plate__sub">' + escapeHtml(dish.subtitle) + "</p>" +
        "</div>" +
        motifSvg +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
     Page 1: Dish Archive Rendering & Filters
     ------------------------------------------------------------------------ */
  function renderDishGrid() {
    var grid = document.getElementById("dishGrid");
    var counter = document.getElementById("dishResultCount");
    if (!grid) return;

    var filtered = DISHES.filter(function (dish) {
      var matchCat = dishFilter === "all" || dish.category === dishFilter;
      var matchVeg = !vegOnly || dish.veg;
      return matchCat && matchVeg;
    });

    if (counter) {
      counter.textContent = "Showing " + filtered.length + " of " + DISHES.length + " dishes";
    }

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state">' +
          "<p>No dishes match that exact combination right now.</p>" +
          '<button type="button" class="btn btn--ghost btn--small" id="resetDishFilters">Reset Filters</button>' +
        "</div>";
      var resetBtn = document.getElementById("resetDishFilters");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          dishFilter = "all";
          vegOnly = false;
          syncDishFilterButtons();
          renderDishGrid();
        });
      }
      return;
    }

    var html = "";
    for (var i = 0; i < filtered.length; i += 1) {
      var dish = filtered[i];
      var dietLabel = dish.veg ? "Veg" : "Non-veg";
      var dietColor = dish.veg ? "var(--pistachio)" : "var(--pomegranate)";
      var saved = isSaved(dish.id);
      html +=
        '<article class="dish-card">' +
          buildDishVisualHtml(dish) +
          '<div class="dish-card__body">' +
            '<div class="dish-card__kicker">' +
              "<span>" + escapeHtml(dish.categoryLabel) + "</span>" +
              '<span class="sep">&middot;</span>' +
              "<span>" + escapeHtml(dish.era) + "</span>" +
              '<span class="sep">&middot;</span>' +
              '<span style="color:' + dietColor + '; font-weight: 600;">' + dietLabel + "</span>" +
            "</div>" +
            '<h3 class="dish-card__title">' + escapeHtml(dish.name) + "</h3>" +
            '<p class="dish-card__excerpt">' + escapeHtml(dish.excerpt) + "</p>" +
            '<div class="dish-card__footer">' +
              '<button type="button" class="dish-card__action" data-open-dish="' + escapeHtml(dish.id) + '">Read history &rarr;</button>' +
              '<button type="button" class="save-btn' + (saved ? " is-saved" : "") + '" data-save-dish="' + escapeHtml(dish.id) + '" aria-pressed="' + (saved ? "true" : "false") + '">' +
                (saved ? "Saved" : "Save") +
              "</button>" +
            "</div>" +
          "</div>" +
        "</article>";
    }

    grid.innerHTML = html;
    initImageFallbacks();

    var openBtns = grid.querySelectorAll("[data-open-dish]");
    for (var a = 0; a < openBtns.length; a += 1) {
      openBtns[a].addEventListener("click", function () {
        openDishModal(this.getAttribute("data-open-dish"));
      });
    }

    var saveBtns = grid.querySelectorAll("[data-save-dish]");
    for (var b = 0; b < saveBtns.length; b += 1) {
      saveBtns[b].addEventListener("click", function () {
        toggleSaved(this.getAttribute("data-save-dish"));
      });
    }
  }

  function syncDishFilterButtons() {
    var btns = document.querySelectorAll("[data-dish-filter]");
    for (var i = 0; i < btns.length; i += 1) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-dish-filter") === dishFilter ? "true" : "false");
    }
    var vegBtn = document.getElementById("vegOnlyToggle");
    if (vegBtn) vegBtn.setAttribute("aria-pressed", vegOnly ? "true" : "false");
  }

  function initDishArchive() {
    if (!document.getElementById("dishGrid")) return;
    var btns = document.querySelectorAll("[data-dish-filter]");
    for (var i = 0; i < btns.length; i += 1) {
      btns[i].addEventListener("click", function () {
        dishFilter = this.getAttribute("data-dish-filter");
        syncDishFilterButtons();
        renderDishGrid();
      });
    }
    var vegBtn = document.getElementById("vegOnlyToggle");
    if (vegBtn) {
      vegBtn.addEventListener("click", function () {
        vegOnly = !vegOnly;
        syncDishFilterButtons();
        renderDishGrid();
      });
    }
    renderDishGrid();
  }

  /* ------------------------------------------------------------------------
     Dish Detail Modal & Saved Drawer
     ------------------------------------------------------------------------ */
  function openDishModal(id) {
    var dish = findDish(id);
    var backdrop = document.getElementById("dishModalBackdrop");
    var body = document.getElementById("dishModalBody");
    if (!dish || !backdrop || !body) return;

    var dietText = dish.veg ? "Vegetarian" : "Non-vegetarian (ask vendor for veg versions where offered)";
    var saved = isSaved(dish.id);

    body.innerHTML =
      '<div class="dish-modal__visual">' +
        buildDishVisualHtml(dish) +
      "</div>" +
      '<div class="dish-modal__content">' +
        '<p class="eyebrow-line">' +
          "<span>" + escapeHtml(dish.plate) + "</span>" +
          '<span class="sep">&middot;</span>' +
          "<span>" + escapeHtml(dish.categoryLabel) + "</span>" +
          '<span class="sep">&middot;</span>' +
          "<span>" + escapeHtml(dish.era) + "</span>" +
        "</p>" +
        '<h2 class="dish-modal__title" id="dishModalTitle">' + escapeHtml(dish.name) + "</h2>" +
        '<p class="dish-modal__story">' + escapeHtml(dish.story) + "</p>" +
        '<dl class="accession-dl">' +
          '<div class="accession-dl__row"><dt>Diet</dt><dd>' + escapeHtml(dietText) + "</dd></div>" +
          '<div class="accession-dl__row"><dt>Where to Try</dt><dd>' + escapeHtml(dish.hood) + "</dd></div>" +
          '<div class="accession-dl__row"><dt>Best Hours</dt><dd>' + escapeHtml(dish.time) + "</dd></div>" +
          '<div class="accession-dl__row"><dt>Street Price</dt><dd class="tabular">' + escapeHtml(dish.price) + "</dd></div>" +
          '<div class="accession-dl__row"><dt>Heat Profile</dt><dd>' + escapeHtml(dish.spice) + "</dd></div>" +
          '<div class="accession-dl__row"><dt>Key Spices</dt><dd>' + escapeHtml(dish.spices.join(" · ")) + "</dd></div>" +
        "</dl>" +
        '<div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">' +
          '<button type="button" class="btn btn--primary btn--small" id="modalSaveBtn">' + (saved ? "Saved in Tasting List" : "Save to Tasting List") + "</button>" +
          '<button type="button" class="btn btn--ghost btn--small" id="modalAskBtn">Ask Guide about this dish</button>' +
        "</div>" +
      "</div>";

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    initImageFallbacks();

    var modalSave = document.getElementById("modalSaveBtn");
    if (modalSave) {
      modalSave.addEventListener("click", function () {
        toggleSaved(dish.id);
        this.textContent = isSaved(dish.id) ? "Saved in Tasting List" : "Save to Tasting List";
      });
    }

    var modalAsk = document.getElementById("modalAskBtn");
    if (modalAsk) {
      modalAsk.addEventListener("click", function () {
        closeDishModal();
        openChatWithPrompt("Tell me more about " + dish.name + " and what to pair with it.");
      });
    }
  }

  function closeDishModal() {
    var backdrop = document.getElementById("dishModalBackdrop");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  function openSavedDrawer() {
    var drawer = document.getElementById("savedDrawer");
    var backdrop = document.getElementById("savedBackdrop");
    if (!drawer || !backdrop) return;
    renderSavedDrawer();
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeSavedDrawer() {
    var drawer = document.getElementById("savedDrawer");
    var backdrop = document.getElementById("savedBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.setAttribute("aria-hidden", "true");
  }

  function initOverlays() {
    var dishBackdrop = document.getElementById("dishModalBackdrop");
    var dishClose = document.getElementById("dishModalClose");
    if (dishClose) dishClose.addEventListener("click", closeDishModal);
    if (dishBackdrop) {
      dishBackdrop.addEventListener("click", function (e) {
        if (e.target === dishBackdrop) closeDishModal();
      });
    }

    var savedOpeners = document.querySelectorAll("[data-open-saved]");
    for (var i = 0; i < savedOpeners.length; i += 1) {
      savedOpeners[i].addEventListener("click", openSavedDrawer);
    }
    var savedClose = document.getElementById("savedClose");
    var savedBackdrop = document.getElementById("savedBackdrop");
    if (savedClose) savedClose.addEventListener("click", closeSavedDrawer);
    if (savedBackdrop) savedBackdrop.addEventListener("click", closeSavedDrawer);

    var savedClear = document.getElementById("savedClear");
    if (savedClear) {
      savedClear.addEventListener("click", function () {
        savedIds = [];
        writeStorage(STORAGE_SAVED, savedIds);
        updateSavedUI();
        showToast("Cleared your saved tasting list.");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeDishModal();
        closeSavedDrawer();
        setChatOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Page 2: Walking Food Trails & Interactive SVG Route Map
     ------------------------------------------------------------------------ */
  function renderTrail() {
    var stopsContainer = document.getElementById("trailStopsContainer");
    var routesLayer = document.getElementById("mapRoutesLayer");
    var pinsLayer = document.getElementById("mapPinsLayer");
    if (!stopsContainer || !routesLayer || !pinsLayer) return;

    var trail = TRAILS[activeTrailKey];
    if (!trail) return;

    if (!activeStopId || !trail.stops.some(function (s) { return s.id === activeStopId; })) {
      activeStopId = trail.stops[0].id;
    }

    document.getElementById("mapTrailTitle").textContent = trail.title;
    document.getElementById("mapTrailWindow").textContent = trail.window;
    document.getElementById("trailStatStops").textContent = "0" + trail.stops.length;
    document.getElementById("trailStatDistance").textContent = trail.distance;
    document.getElementById("trailStatDuration").textContent = trail.duration;

    // SVG polyline connecting active stops
    var points = trail.stops.map(function (s) { return s.x + "," + s.y; }).join(" ");
    routesLayer.innerHTML =
      '<polyline class="map-route-line" points="' + points + '" fill="none" stroke="' + trail.color + '" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round" />';

    // SVG clickable pins
    var pinsHtml = "";
    for (var i = 0; i < trail.stops.length; i += 1) {
      var st = trail.stops[i];
      var isActive = st.id === activeStopId;
      pinsHtml +=
        '<g class="map-pin' + (isActive ? " is-active" : "") + '" data-select-stop="' + escapeHtml(st.id) + '" role="button" tabindex="0" aria-label="Stop ' + escapeHtml(st.code) + ": " + escapeHtml(st.name) + '">' +
          '<circle cx="' + st.x + '" cy="' + st.y + '" r="' + (isActive ? 15 : 12) + '" fill="' + (isActive ? trail.color : "#fcfaf5") + '" stroke="' + trail.color + '" stroke-width="2.5" />' +
          '<text x="' + st.x + '" y="' + (st.y + 4) + '" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="' + (isActive ? "#fcfaf5" : trail.color) + '">' + escapeHtml(st.code) + "</text>" +
        "</g>";
    }
    pinsLayer.innerHTML = pinsHtml;

    // Stop cards
    var cardsHtml = "";
    for (var j = 0; j < trail.stops.length; j += 1) {
      var stop = trail.stops[j];
      var dish = findDish(stop.dishId);
      var saved = dish ? isSaved(dish.id) : false;
      var highlighted = stop.id === activeStopId;
      cardsHtml +=
        '<article class="stop-card' + (highlighted ? " is-highlighted" : "") + '" data-stop-card="' + escapeHtml(stop.id) + '">' +
          '<div class="stop-card__head">' +
            '<span class="stop-card__index">Stop ' + escapeHtml(stop.code) + "</span>" +
            '<span class="stop-card__time">' + escapeHtml(stop.time) + "</span>" +
          "</div>" +
          '<h3 class="stop-card__title">' + escapeHtml(stop.name) + "</h3>" +
          '<p class="stop-card__hood">' + escapeHtml(stop.hood) + (dish ? " &middot; Featured dish: " + escapeHtml(dish.name) : "") + "</p>" +
          '<p class="stop-card__desc">' + escapeHtml(stop.desc) + "</p>" +
          '<div class="stop-card__foot">' +
            '<button type="button" class="dish-card__action" data-focus-stop="' + escapeHtml(stop.id) + '">Locate on map</button>' +
            '<div style="display: flex; gap: 0.5rem;">' +
              (dish ? '<button type="button" class="btn btn--ghost btn--small" data-open-dish="' + escapeHtml(dish.id) + '">Dish details</button>' : "") +
              (dish ? '<button type="button" class="save-btn' + (saved ? " is-saved" : "") + '" data-save-dish="' + escapeHtml(dish.id) + '" aria-pressed="' + (saved ? "true" : "false") + '">' + (saved ? "Saved" : "Save") + "</button>" : "") +
            "</div>" +
          "</div>" +
        "</article>";
    }
    stopsContainer.innerHTML = cardsHtml;

    // Bind pin clicks & keyboard
    var pinNodes = pinsLayer.querySelectorAll("[data-select-stop]");
    for (var p = 0; p < pinNodes.length; p += 1) {
      pinNodes[p].addEventListener("click", function () {
        activeStopId = this.getAttribute("data-select-stop");
        renderTrail();
      });
      pinNodes[p].addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activeStopId = this.getAttribute("data-select-stop");
          renderTrail();
        }
      });
    }

    var focusBtns = stopsContainer.querySelectorAll("[data-focus-stop]");
    for (var f = 0; f < focusBtns.length; f += 1) {
      focusBtns[f].addEventListener("click", function () {
        activeStopId = this.getAttribute("data-focus-stop");
        renderTrail();
      });
    }

    var openBtns = stopsContainer.querySelectorAll("[data-open-dish]");
    for (var o = 0; o < openBtns.length; o += 1) {
      openBtns[o].addEventListener("click", function () {
        openDishModal(this.getAttribute("data-open-dish"));
      });
    }

    var saveBtns = stopsContainer.querySelectorAll("[data-save-dish]");
    for (var s = 0; s < saveBtns.length; s += 1) {
      saveBtns[s].addEventListener("click", function () {
        toggleSaved(this.getAttribute("data-save-dish"));
      });
    }
  }

  function initTrailsPage() {
    if (!document.getElementById("trailStopsContainer")) return;
    var routeBtns = document.querySelectorAll("[data-trail-select]");
    for (var i = 0; i < routeBtns.length; i += 1) {
      routeBtns[i].addEventListener("click", function () {
        activeTrailKey = this.getAttribute("data-trail-select");
        activeStopId = null;
        for (var j = 0; j < routeBtns.length; j += 1) {
          routeBtns[j].setAttribute("aria-pressed", routeBtns[j].getAttribute("data-trail-select") === activeTrailKey ? "true" : "false");
        }
        renderTrail();
      });
    }
    renderTrail();
  }

  /* ------------------------------------------------------------------------
     Page 3: Deccani Spice Ledger & Potli Masala Desk
     ------------------------------------------------------------------------ */
  function findSpice(id) {
    for (var i = 0; i < SPICES.length; i += 1) {
      if (SPICES[i].id === id) return SPICES[i];
    }
    return null;
  }

  function toggleSpice(id) {
    var idx = selectedSpices.indexOf(id);
    if (idx !== -1) {
      selectedSpices.splice(idx, 1);
    } else if (selectedSpices.length >= 4) {
      showToast("A classic potli holds up to 4 spices—remove one first.");
      return;
    } else {
      selectedSpices.push(id);
    }
    renderSpices();
    renderPotliDesk();
  }

  function renderSpices() {
    var grid = document.getElementById("spiceGrid");
    var hint = document.getElementById("spiceSelectionHint");
    if (!grid) return;

    if (hint) {
      hint.textContent = selectedSpices.length + " of 4 spices selected for your potli";
    }

    var filtered = SPICES.filter(function (sp) {
      return spiceRoleFilter === "all" || sp.role === spiceRoleFilter;
    });

    var html = "";
    for (var i = 0; i < filtered.length; i += 1) {
      var sp = filtered[i];
      var selected = selectedSpices.indexOf(sp.id) !== -1;
      html +=
        '<button type="button" class="spice-card' + (selected ? " is-selected" : "") + '" data-spice-toggle="' + escapeHtml(sp.id) + '" aria-pressed="' + (selected ? "true" : "false") + '">' +
          '<div class="spice-card__head">' +
            "<span>" + escapeHtml(sp.code) + "</span>" +
            '<span class="spice-swatch" style="background:' + escapeHtml(sp.color) + ';" aria-hidden="true"></span>' +
          "</div>" +
          '<h3 class="spice-card__title">' + escapeHtml(sp.name) + "</h3>" +
          '<p class="spice-card__local">' + escapeHtml(sp.local) + "</p>" +
          '<p class="spice-card__note">' + escapeHtml(sp.note) + "</p>" +
          '<div class="spice-card__foot">' +
            "<span>" + escapeHtml(sp.roleLabel) + "</span>" +
            "<strong>" + (selected ? "In Potli" : "+ Add") + "</strong>" +
          "</div>" +
        "</button>";
    }
    grid.innerHTML = html;

    var cards = grid.querySelectorAll("[data-spice-toggle]");
    for (var j = 0; j < cards.length; j += 1) {
      cards[j].addEventListener("click", function () {
        toggleSpice(this.getAttribute("data-spice-toggle"));
      });
    }
  }

  function renderPotliDesk() {
    var tokenWrap = document.getElementById("potliTokens");
    var matchesList = document.getElementById("potliMatches");
    if (!tokenWrap || !matchesList) return;

    if (selectedSpices.length === 0) {
      tokenWrap.innerHTML = '<span style="font-family: sans-serif; font-size: 0.85rem; color: var(--night-muted);">No spices selected yet.</span>';
      document.getElementById("barAroma").style.width = "0%";
      document.getElementById("barEarth").style.width = "0%";
      document.getElementById("barHeat").style.width = "0%";
      document.getElementById("valAroma").textContent = "0%";
      document.getElementById("valEarth").textContent = "0%";
      document.getElementById("valHeat").textContent = "0%";
      matchesList.innerHTML = "<li>Select spices above to reveal traditional Hyderabadi dish pairings.</li>";
      return;
    }

    var tokensHtml = "";
    var aromaSum = 0;
    var earthSum = 0;
    var heatSum = 0;
    var dishScores = {};

    for (var i = 0; i < selectedSpices.length; i += 1) {
      var sp = findSpice(selectedSpices[i]);
      if (!sp) continue;
      aromaSum += sp.aroma;
      earthSum += sp.earth;
      heatSum += sp.heat;
      tokensHtml +=
        '<span class="potli-token">' +
          escapeHtml(sp.name) +
          '<button type="button" data-remove-spice="' + escapeHtml(sp.id) + '" aria-label="Remove ' + escapeHtml(sp.name) + '">&times;</button>' +
        "</span>";
      for (var d = 0; d < sp.dishes.length; d += 1) {
        var dn = sp.dishes[d];
        dishScores[dn] = (dishScores[dn] || 0) + 1;
      }
    }

    tokenWrap.innerHTML = tokensHtml;
    var removeBtns = tokenWrap.querySelectorAll("[data-remove-spice]");
    for (var r = 0; r < removeBtns.length; r += 1) {
      removeBtns[r].addEventListener("click", function () {
        toggleSpice(this.getAttribute("data-remove-spice"));
      });
    }

    var count = selectedSpices.length;
    var avgAroma = Math.round(aromaSum / count);
    var avgEarth = Math.round(earthSum / count);
    var avgHeat = Math.round(heatSum / count);

    document.getElementById("barAroma").style.width = avgAroma + "%";
    document.getElementById("barEarth").style.width = avgEarth + "%";
    document.getElementById("barHeat").style.width = avgHeat + "%";
    document.getElementById("valAroma").textContent = avgAroma + "%";
    document.getElementById("valEarth").textContent = avgEarth + "%";
    document.getElementById("valHeat").textContent = avgHeat + "%";

    var ranked = Object.keys(dishScores).sort(function (a, b) {
      return dishScores[b] - dishScores[a];
    }).slice(0, 4);

    matchesList.innerHTML = ranked.map(function (name) {
      var shared = dishScores[name];
      return "<li>" + escapeHtml(name) + ' <span style="color: var(--night-muted); font-size: 0.84rem;">(' + shared + "/" + count + " aromatics)</span></li>";
    }).join("");
  }

  function initSpicesPage() {
    if (!document.getElementById("spiceGrid")) return;
    var roleBtns = document.querySelectorAll("[data-spice-filter]");
    for (var i = 0; i < roleBtns.length; i += 1) {
      roleBtns[i].addEventListener("click", function () {
        spiceRoleFilter = this.getAttribute("data-spice-filter");
        for (var j = 0; j < roleBtns.length; j += 1) {
          roleBtns[j].setAttribute("aria-pressed", roleBtns[j].getAttribute("data-spice-filter") === spiceRoleFilter ? "true" : "false");
        }
        renderSpices();
      });
    }

    var presetBtns = document.querySelectorAll("[data-potli-preset]");
    for (var p = 0; p < presetBtns.length; p += 1) {
      presetBtns[p].addEventListener("click", function () {
        var key = this.getAttribute("data-potli-preset");
        if (POTLI_PRESETS[key]) {
          selectedSpices = POTLI_PRESETS[key].slice();
          renderSpices();
          renderPotliDesk();
          showToast("Loaded the classic " + this.textContent + ".");
        }
      });
    }

    var clearBtn = document.getElementById("potliClearBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        selectedSpices = [];
        renderSpices();
        renderPotliDesk();
      });
    }

    renderSpices();
    renderPotliDesk();
  }

  /* ------------------------------------------------------------------------
     Page 4: Local Reader Notebook Submissions (about.html)
     ------------------------------------------------------------------------ */
  function renderSubmissions() {
    var list = document.getElementById("savedSubmissions");
    if (!list) return;
    var notes = readStorage(STORAGE_NOTES, []);
    if (!Array.isArray(notes) || notes.length === 0) {
      list.innerHTML = "";
      return;
    }
    var html = "";
    for (var i = notes.length - 1; i >= 0; i -= 1) {
      var n = notes[i];
      html +=
        '<div class="submission-note">' +
          "<strong>" + escapeHtml(n.dish) + "</strong> &middot; " + escapeHtml(n.area) + " (" + escapeHtml(n.time) + ")" +
          "<p>" + escapeHtml(n.note) + " — <em>" + escapeHtml(n.name) + "</em></p>" +
        "</div>";
    }
    list.innerHTML = html;
  }

  function initAboutPage() {
    var form = document.getElementById("submissionForm");
    if (!form) return;
    var status = document.getElementById("submissionStatus");
    var clearBtn = document.getElementById("clearSubmissions");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var dish = form.elements.dish.value.trim();
      var area = form.elements.area.value;
      var time = form.elements.time.value;
      var note = form.elements.note.value.trim();
      if (!name || !dish || !note) return;

      var notes = readStorage(STORAGE_NOTES, []);
      if (!Array.isArray(notes)) notes = [];
      notes.push({ name: name, dish: dish, area: area, time: time, note: note });
      writeStorage(STORAGE_NOTES, notes);
      form.reset();
      if (status) status.textContent = "Saved \"" + dish + "\" to your local archive notebook.";
      renderSubmissions();
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        writeStorage(STORAGE_NOTES, []);
        renderSubmissions();
        if (status) status.textContent = "Notebook cleared on this device.";
      });
    }

    renderSubmissions();
  }

  /* ------------------------------------------------------------------------
     Culinary Chatbot: "The Bawarchi Guide"
     ------------------------------------------------------------------------ */
  function buildBotReply(query) {
    var q = query.toLowerCase();

    // Credits / About
    if (/(credit|who made|who built|created|cmr|kundapally|oroindia|partner|about this)/.test(q)) {
      return {
        text: "Dastarkhwan of the Deccan is created and credited equally to CMR School, Kundapally and Oro. The publication is powered by Oroindia.com and built with pure HTML, CSS, and JavaScript.",
        meta: "Equal Joint Credit · CMR School, Kundapally & Oro"
      };
    }

    // Vegetarian
    if (/(veg|vegetarian|no meat|plant|paneer|without meat)/.test(q)) {
      return {
        text: "Hyderabad has wonderful vegetarian street food beyond biryani:",
        list: [
          "Irani Chai & Osmania Biscuit — Abids & Old City cafes (early morning or 4 PM)",
          "Bandi Ghee Dosa & Punugulu — Begum Bazar & Nampally pushcarts",
          "Mirchi ka Salan & Baghara Rice — nutty roasted sesame and peanut gravy",
          "Mirchi Bajji — ask for plain tamarind-ajwain filling (skip keema lukhmi)",
          "Qubani ka Meetha or Double ka Meetha — sweet apricot & saffron finishes"
        ],
        dishId: "mirchi-ka-salan"
      };
    }

    // Kachchi vs Pakki biryani
    if (/(kachchi|pakki|difference|types of biryani|how is biryani)/.test(q)) {
      return {
        text: "In Kachchi Gosht Dum Biryani (Hyderabad’s signature), raw marinated meat and parboiled basmati cook together inside a dough-sealed copper deg so juices steam upward into the rice. In Pakki biryani, meat and rice are cooked separately first and layered afterward for gentler finishing.",
        dishId: "dum-biryani"
      };
    }

    // Specific dish lookup
    if (/osmania|irani|chai|tea|biscuit/.test(q)) {
      return {
        text: "Irani chai separates milk reduction from tea brewing: milk simmers for hours while tea liquor steeps under a sealed lid (dum). Osmania biscuits—soft, lightly sweet, and faintly salty—were popularized during the era of the seventh Nizam, Mir Osman Ali Khan.",
        dishId: "irani-chai-osmania"
      };
    }

    if (/haleem|ghotna|ramzan|ramadan|pista/.test(q)) {
      return {
        text: "Hyderabadi Haleem descends from Arabian harees blended with Deccani lentils, pepper, ghee, and rose petals. It is pounded for hours with wooden mallets (ghotna) over brick kilns and holds a Geographical Indication (GI) tag. Best tasted fresh around 17:30–22:30.",
        dishId: "haleem"
      };
    }

    if (/pathar|granite|kebab|gosht|smoky/.test(q)) {
      return {
        text: "Pathar ka Gosht is seared over a heated two-inch slab of black Deccan granite stone. Dagad phool (black stone flower) and ghee give it mineral warmth and tender edges—ideal after 18:30 near Madina and Charminar.",
        dishId: "pathar-ka-gosht"
      };
    }

    if (/lukhmi|bajji|mirchi bajji|samosa|rain|4 pm|evening snack/.test(q)) {
      return {
        text: "Lukhmi is Hyderabad’s square, flat, yogurt-dough cousin of the samosa, traditionally filled with spiced keema (veg bakery versions exist). Pair it with crisp Mirchi Bajji stuffed with tamarind and ajwain around 16:00–19:30.",
        dishId: "mirchi-lukhmi"
      };
    }

    if (/qubani|khubani|apricot|double ka meetha|sweet|dessert|meetha/.test(q)) {
      return {
        text: "Two heritage sweets close every Old City feast: Qubani ka Meetha (slow-stewed dried apricots topped with thick malai cream) and Double ka Meetha (crisp milk-bread steeped in saffron-cardamom rabri). For a lighter finish, try Qubani first—its natural tartness cuts rich meals cleanly.",
        dishId: "qubani-ka-meetha"
      };
    }

    if (/punugulu|dosa|bandi|breakfast|morning|dawn/.test(q)) {
      return {
        text: "Start before 09:00 along Begum Bazar or Nampally for crisp ghee dosas and golden lentil punugulu served off pushcarts (bandis) with fiery ginger and roasted peanut chutneys. Follow it with a saucer of Irani chai.",
        dishId: "punugulu-bandi-dosa"
      };
    }

    if (/biryani|salan|raita/.test(q)) {
      return {
        text: "For the freshest Kachchi Gosht Dum Biryani, arrive when degs open (12:30–13:30 or 19:30–21:00). Always spoon tangy Mirchi ka Salan over one side of your plate and cool onion raita on the other to balance saffron richness.",
        dishId: "dum-biryani"
      };
    }

    // Mild / kids / low spice
    if (/(mild|kid|child|not spicy|low spice|less spicy|gentle|spice level)/.test(q)) {
      return {
        text: "Hyderabad cuisine prizes aroma over sudden chilli burn! For mild palates or kids, try:",
        list: [
          "Irani Chai & warm Osmania Biscuits (mild, buttery, sweet-salt)",
          "Hyderabadi Haleem — skip extra green chillies and ask for lime and cashews",
          "Double ka Meetha or Qubani ka Meetha with chilled malai",
          "Plain ghee dosa without red karam chutney at morning bandis"
        ],
        dishId: "irani-chai-osmania"
      };
    }

    // Spicy
    if (/(spicy|hot|fiery|chilli|guntur)/.test(q)) {
      return {
        text: "If you love lively Deccani heat, try crisp Mirchi Bajji with crushed peanut chutney, ghee karam dosa at Begum Bazar bandis, or ask for extra roasted-chilli Mirchi ka Salan alongside your biryani.",
        dishId: "mirchi-lukhmi"
      };
    }

    // Spices / Methods
    if (/(dagad|stone flower|kalpasi|lichen|shahi jeera|potli|spice|masala)/.test(q)) {
      return {
        text: "Dagad phool (black stone flower) is a wild dried lichen that lends an unmistakable rain-on-stone, smoky earthiness to Pathar ka Gosht and biryani potlis. Shahi jeera (royal caraway) adds sweet pine warmth. You can mix both on our Spices page inside the Potli Masala desk.",
        meta: "Visit spices.html to test pairings"
      };
    }

    if (/(dum|baghaar|dhungar|birista|method|technique|cook)/.test(q)) {
      return {
        text: "Four pillars define Hyderabadi cooking: Dum (sealing pots with dough so steam perfumes food), Baghaar (tempering roasted sesame, peanut, and curry leaves), Birista (crisp caramelized onions), and Dhungar (capturing ghee-clove ember smoke).",
        meta: "Full glossary available on spices.html"
      };
    }

    // Late night / timings / neighbourhoods / one-day plan
    if (/(late|night|midnight|dinner|after 9|10 pm|11 pm)/.test(q)) {
      return {
        text: "Old City comes alive after 19:30. Visit Pathergatti and Madina for freshly lifted Dum Biryani, Pathar ka Gosht off heated granite, and slow-cooked Haleem (until about 23:00), followed by chilled Qubani ka Meetha.",
        dishId: "pathar-ka-gosht"
      };
    }

    if (/(charminar|old city|pathergatti|madina|laad|begum bazar|abids|nampally|tolichowki|mozamjahi)/.test(q)) {
      return {
        text: "Match your lane to the hour: Begum Bazar & Nampally shine at dawn (06:00–09:00) for bandi dosas and chai. Mozamjahi Market peaks around 17:00 for mirchi bajji. Charminar, Pathergatti, and Madina are unforgettable from 12:30–14:00 or 19:00–22:30.",
        meta: "Open trails.html for our interactive map"
      };
    }

    if (/(day plan|itinerary|2-hour|two hour|custom plan|walk|route|trail|first time|first in hyderabad|recommend)/.test(q)) {
      return {
        text: "A classic first-timer day in Hyderabad:",
        list: [
          "07:30 — Irani Chai & Osmania Biscuits (Abids or Nampally)",
          "13:00 — Kachchi Gosht Dum Biryani + Mirchi ka Salan (Pathergatti)",
          "16:30 — Lukhmi & Mirchi Bajji (Charminar or Mozamjahi Market)",
          "20:00 — Pathar ka Gosht or Haleem, finished with Qubani ka Meetha"
        ],
        dishId: "dum-biryani"
      };
    }

    if (/(budget|price|cost|cheap|student|affordable)/.test(q)) {
      return {
        text: "Hyderabad street food is very student-friendly: Irani chai with Osmania biscuits costs Rs. 25–60, morning bandi dosas or punugulu run Rs. 45–100, and evening lukhmi or mirchi bajji are Rs. 40–90. Sharing a full biryani plate brings lunch under Rs. 160 per person.",
        meta: "Approximate street-stall ranges"
      };
    }

    if (/^(hi|hello|hey|salaam|namaste|adaab)/.test(q)) {
      return {
        text: "Adaab and welcome! I am The Bawarchi Guide. Ask me for vegetarian picks, mild dishes for kids, spice history (like dagad phool or dum cooking), walking route timing, or late-night bites around Charminar."
      };
    }

    return {
      text: "Great question! I can help with dish recommendations (veg, mild, spicy, sweets, late-night), neighbourhood timing (Charminar, Begum Bazar, Abids), or culinary history like dum cooking, dagad phool, and kachchi vs. pakki biryani. Try asking: \"Recommend vegetarian street food\" or \"Best time to visit Charminar\"."
    };
  }

  function appendChatMessage(sender, content) {
    var box = document.getElementById("chatMessages");
    if (!box) return;

    var el = document.createElement("div");
    el.className = "chat-msg " + (sender === "user" ? "chat-msg--user" : "chat-msg--bot");

    if (typeof content === "string") {
      el.innerHTML = "<p>" + escapeHtml(content) + "</p>";
    } else {
      var html = "<p>" + escapeHtml(content.text) + "</p>";
      if (content.list && content.list.length) {
        html += '<ul class="chat-rec-list">';
        for (var i = 0; i < content.list.length; i += 1) {
          html += "<li>" + escapeHtml(content.list[i]) + "</li>";
        }
        html += "</ul>";
      }
      if (content.dishId) {
        var dish = findDish(content.dishId);
        if (dish) {
          html += '<button type="button" class="chat-inline-btn" data-chat-open-dish="' + escapeHtml(dish.id) + '">Inspect ' + escapeHtml(dish.name) + "</button>";
        }
      }
      if (content.meta) {
        html += '<span class="chat-msg__meta">' + escapeHtml(content.meta) + "</span>";
      }
      el.innerHTML = html;

      var inlineDishBtn = el.querySelector("[data-chat-open-dish]");
      if (inlineDishBtn) {
        inlineDishBtn.addEventListener("click", function () {
          openDishModal(this.getAttribute("data-chat-open-dish"));
        });
      }
    }

    box.appendChild(el);
    box.scrollTop = box.scrollHeight;
  }

  function setChatOpen(open) {
    var panel = document.getElementById("chatPanel");
    var launcher = document.getElementById("chatLauncher");
    if (!panel || !launcher) return;
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    launcher.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var input = document.getElementById("chatInput");
      if (input) window.setTimeout(function () { input.focus(); }, 180);
    }
  }

  function submitChatQuery(text) {
    var trimmed = text.trim();
    if (!trimmed) return;
    appendChatMessage("user", trimmed);
    var reply = buildBotReply(trimmed);
    window.setTimeout(function () {
      appendChatMessage("bot", reply);
    }, 180);
  }

  function openChatWithPrompt(promptText) {
    setChatOpen(true);
    if (promptText) submitChatQuery(promptText);
  }

  function initChatbot() {
    var launcher = document.getElementById("chatLauncher");
    var panel = document.getElementById("chatPanel");
    var closeBtn = document.getElementById("chatClose");
    var form = document.getElementById("chatForm");
    var input = document.getElementById("chatInput");
    var box = document.getElementById("chatMessages");
    if (!launcher || !panel || !form || !input || !box) return;

    // Welcome message
    appendChatMessage("bot", {
      text: "Adaab! I can recommend Hyderabad street dishes for your taste, spice level, or schedule—and answer doubts about origins, spices, and walking routes.",
      meta: "Ask below or choose a quick topic"
    });

    launcher.addEventListener("click", function () {
      var currentlyOpen = panel.classList.contains("is-open");
      setChatOpen(!currentlyOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setChatOpen(false);
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = input.value;
      input.value = "";
      submitChatQuery(val);
    });

    var quickBtns = document.querySelectorAll("[data-chat-prompt]");
    for (var i = 0; i < quickBtns.length; i += 1) {
      quickBtns[i].addEventListener("click", function () {
        submitChatQuery(this.getAttribute("data-chat-prompt"));
      });
    }

    var externalTriggers = document.querySelectorAll("[data-open-chat]");
    for (var j = 0; j < externalTriggers.length; j += 1) {
      externalTriggers[j].addEventListener("click", function () {
        openChatWithPrompt(this.getAttribute("data-open-chat"));
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initReadingProgress();
    initImageFallbacks();
    initMobileNav();
    initOverlays();
    initDishArchive();
    initTrailsPage();
    initSpicesPage();
    initAboutPage();
    initChatbot();
    updateSavedUI();
  });
})();
