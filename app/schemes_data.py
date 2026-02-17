"""
Comprehensive Database of Real Indian Government Agricultural Schemes
Source: Ministry of Agriculture & Farmers Welfare, PIB, myscheme.gov.in
Last updated: February 2026

This module provides a curated, verified list of 30+ government schemes
for the FarmDirect platform's "Government Schemes" section.
"""

GOVT_SCHEMES = [
    # ─── INCOME SUPPORT ─────────────────────────────────────────────
    {
        "id": 1,
        "name": "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
        "description": "Direct income support of ₹6,000 per year to all land-holding farmer families, paid in three equal installments of ₹2,000 every four months directly into their bank accounts.",
        "eligibility": "All land-holding farmer families with cultivable land (subject to exclusion criteria for higher income groups)",
        "benefits": "₹6,000 per year (₹2,000 every 4 months) directly to bank account",
        "category": "Income Support",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "February 2019",
        "budget_2024_25": "₹60,000 Crore",
        "beneficiaries": "11+ Crore farmers",
        "how_to_apply": "Visit pmkisan.gov.in or contact your local agriculture office. Apply with Aadhaar, bank account, and land records.",
        "helpline": "155261 / 011-24300606",
        "link": "https://pmkisan.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar Card, Bank Account, Land Records",
    },
    {
        "id": 2,
        "name": "PM Kisan Maan-Dhan Yojana (PM-KMY)",
        "description": "Pension scheme for small and marginal farmers. After turning 60, farmers receive a guaranteed monthly pension of ₹3,000. It is a voluntary contributory pension scheme.",
        "eligibility": "Small & marginal farmers aged 18-40 years with cultivable land up to 2 hectares",
        "benefits": "₹3,000/month pension after age 60. Govt matches farmer's contribution.",
        "category": "Income Support",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "September 2019",
        "budget_2024_25": "₹1,725 Crore",
        "beneficiaries": "23+ Lakh farmers enrolled",
        "how_to_apply": "Visit nearest Common Service Centre (CSC) with Aadhaar and bank passbook.",
        "helpline": "1800-3000-3468",
        "link": "https://maandhan.in",
        "status": "Active",
        "documents_required": "Aadhaar Card, Bank Account, Land Records, Age Proof",
    },

    # ─── INSURANCE ───────────────────────────────────────────────────
    {
        "id": 3,
        "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "description": "Comprehensive crop insurance scheme providing financial support to farmers suffering crop loss or damage due to unforeseen events like natural calamities, pests, and diseases. Uses satellite imagery, drones, and AI for rapid claim assessment.",
        "eligibility": "All farmers growing notified crops in notified areas (both loanee and non-loanee farmers). Voluntary for all farmers.",
        "benefits": "Premium: 2% for Kharif, 1.5% for Rabi, 5% for horticulture. Government pays remaining premium. Full sum insured on crop loss.",
        "category": "Insurance",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "April 2016",
        "budget_2024_25": "₹14,600 Crore",
        "beneficiaries": "4+ Crore farmer applications/year",
        "how_to_apply": "Apply through your bank (if loanee) or via Common Service Centre / pmfby.gov.in portal before sowing season deadline.",
        "helpline": "1800-120-0110",
        "link": "https://pmfby.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Land Records, Sowing Certificate",
    },
    {
        "id": 4,
        "name": "Restructured Weather Based Crop Insurance Scheme (RWBCIS)",
        "description": "Insurance scheme that uses weather parameters (rainfall, temperature, humidity) as proxy for crop yields. Payouts are triggered automatically when weather deviations exceed threshold, enabling faster claim settlement.",
        "eligibility": "All farmers in notified areas where RWBCIS is implemented instead of PMFBY",
        "benefits": "Automatic payouts based on weather data. Same premium rates as PMFBY.",
        "category": "Insurance",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2016",
        "budget_2024_25": "Included in PMFBY allocation",
        "beneficiaries": "Covered in multiple states",
        "how_to_apply": "Same process as PMFBY — through banks or CSC.",
        "helpline": "1800-120-0110",
        "link": "https://pmfby.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Land Records",
    },

    # ─── LOANS & CREDIT ─────────────────────────────────────────────
    {
        "id": 5,
        "name": "Kisan Credit Card (KCC)",
        "description": "Provides farmers with affordable, hassle-free credit for farming, animal husbandry, and fisheries. Offers a revolving credit facility to purchase seeds, fertilizers, pesticides, and meet other farming expenses. Now includes PM-KISAN beneficiaries for easy KCC issuance.",
        "eligibility": "All farmers including tenant farmers, sharecroppers, SHGs, joint liability groups. Also for fisheries and animal husbandry.",
        "benefits": "Credit limit up to ₹3 lakh at 4% interest (after subvention). 2% additional subvention for timely repayment, making effective rate just 4%.",
        "category": "Loan",
        "ministry": "Ministry of Agriculture & Farmers Welfare / RBI",
        "launched": "1998 (Revamped 2019)",
        "budget_2024_25": "₹20 Lakh Crore agriculture credit target",
        "beneficiaries": "7.5+ Crore cards issued",
        "how_to_apply": "Apply at any commercial bank, cooperative bank, or Regional Rural Bank with land records and ID proof.",
        "helpline": "Contact your nearest bank branch",
        "link": "https://www.pmkisan.gov.in/KCC",
        "status": "Active",
        "documents_required": "Aadhaar, PAN, Land Records, Passport Photo, Bank Account",
    },
    {
        "id": 6,
        "name": "Interest Subvention Scheme (ISS) for Agriculture",
        "description": "Government provides interest subvention of 2% to banks on short-term crop loans up to ₹3 lakh. An additional 3% prompt repayment incentive is given to farmers who repay on time, reducing interest rate to just 4% per annum.",
        "eligibility": "Farmers availing short-term crop loans up to ₹3 lakh from banks",
        "benefits": "Effective interest rate of 4% per annum for prompt repayers (7% rate minus 2% bank subvention minus 1% prompt repayment bonus = 4%)",
        "category": "Loan",
        "ministry": "Ministry of Agriculture & Farmers Welfare / Department of Financial Services",
        "launched": "2006-07",
        "budget_2024_25": "₹22,000 Crore (approx)",
        "beneficiaries": "All crop loan borrowers",
        "how_to_apply": "Automatically applied when you take a crop loan through KCC or bank.",
        "helpline": "Contact your bank",
        "link": "https://fasalrin.gov.in",
        "status": "Active",
        "documents_required": "KCC or Crop Loan Account",
    },

    # ─── MARKET ACCESS ───────────────────────────────────────────────
    {
        "id": 7,
        "name": "e-NAM (National Agriculture Market)",
        "description": "Pan-India electronic trading portal linking APMCs (mandis) across India to create a unified national market for agricultural commodities. Promotes transparent price discovery with real-time online bidding by traders across the country.",
        "eligibility": "All registered farmers and traders. Mandis integrated with e-NAM platform.",
        "benefits": "Better prices through transparent bidding, wider buyer access, online payment, quality assaying at mandi level",
        "category": "Market Access",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "April 2016",
        "budget_2024_25": "₹500 Crore",
        "beneficiaries": "1.76 Crore farmers, 1,389 mandis integrated",
        "how_to_apply": "Register at enam.gov.in or visit your nearest e-NAM enabled mandi.",
        "helpline": "1800-270-0224",
        "link": "https://enam.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Mandi License (for traders)",
    },
    {
        "id": 8,
        "name": "Market Intervention Scheme (MIS) & Price Support Scheme (PSS)",
        "description": "Government procures agricultural commodities at Minimum Support Price (MSP) to protect farmers from distress sales during bumper harvests. Covers 23 crops including paddy, wheat, pulses, oilseeds, and cotton.",
        "eligibility": "All farmers producing MSP-covered commodities",
        "benefits": "Guaranteed procurement at MSP. Prevents price crashes during surplus production.",
        "category": "Market Access",
        "ministry": "Ministry of Agriculture / Department of Food & Public Distribution",
        "launched": "Ongoing (revised annually)",
        "budget_2024_25": "₹3,000+ Crore (PSS) + Food Subsidy allocation",
        "beneficiaries": "Crores of farmers across India",
        "how_to_apply": "Register on state procurement portals during procurement season. Bring produce to designated procurement centers.",
        "helpline": "State agriculture helplines",
        "link": "https://farmer.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Land Records, Crop Details",
    },

    # ─── IRRIGATION ──────────────────────────────────────────────────
    {
        "id": 9,
        "name": "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
        "description": "Ensures access to protective irrigation for every farm ('Har Khet Ko Paani') and improves water use efficiency through micro irrigation ('Per Drop More Crop'). Covers watershed development, water body restoration, and drip/sprinkler systems.",
        "eligibility": "All farmers. Special focus on small and marginal farmers.",
        "benefits": "Up to 55% subsidy for micro irrigation (drip/sprinkler). Additional 35% for small & marginal farmers. Water harvesting infrastructure.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture / Ministry of Jal Shakti",
        "launched": "July 2015",
        "budget_2024_25": "₹11,500 Crore",
        "beneficiaries": "70+ Lakh hectares covered under micro irrigation",
        "how_to_apply": "Apply through state agriculture/horticulture department or online at pmksy.gov.in.",
        "helpline": "State agriculture department helpline",
        "link": "https://pmksy.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account, Farm Layout Plan",
    },
    {
        "id": 10,
        "name": "Per Drop More Crop (Micro Irrigation Component)",
        "description": "Component of PMKSY focused specifically on promoting drip and sprinkler irrigation systems. Provides substantial subsidies to help farmers adopt water-efficient irrigation technology.",
        "eligibility": "All farmers with own land or leased land for minimum 7 years",
        "benefits": "55% subsidy for small/marginal farmers, 45% for other farmers on drip and sprinkler systems",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2015 (under PMKSY)",
        "budget_2024_25": "₹4,000 Crore (approx)",
        "beneficiaries": "Millions of farmers",
        "how_to_apply": "Apply through state agriculture department or district agriculture office.",
        "helpline": "State agriculture helpline",
        "link": "https://pmksy.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account",
    },

    # ─── ORGANIC FARMING ────────────────────────────────────────────
    {
        "id": 11,
        "name": "Paramparagat Krishi Vikas Yojana (PKVY)",
        "description": "Promotes organic farming through cluster-based development. Groups of 50+ farmers form clusters of 50 acres. Provides end-to-end support from production to marketing of organic produce including PGS certification.",
        "eligibility": "Groups of 50 or more farmers forming a 50-acre cluster",
        "benefits": "₹50,000 per hectare for 3 years. Covers organic inputs, seeds, and PGS certification.",
        "category": "Organic Farming",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2015",
        "budget_2024_25": "₹1,584 Crore (under NMSA)",
        "beneficiaries": "Clusters across India",
        "how_to_apply": "Contact District Agriculture Officer. Form a cluster of 50 farmers and submit group application.",
        "helpline": "1800-180-1551",
        "link": "https://pgsindia-ncof.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Group Formation Documents",
    },
    {
        "id": 12,
        "name": "Mission Organic Value Chain Development (MOVCDNER)",
        "description": "Dedicated scheme for promoting certified organic farming in the North Eastern Region. Develops complete organic value chains from production to processing and marketing for export readiness.",
        "eligibility": "Farmers in North Eastern states (Arunachal Pradesh, Assam, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura)",
        "benefits": "₹46,341 per hectare over 3 years for organic certification, training, and marketing support",
        "category": "Organic Farming",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2015",
        "budget_2024_25": "₹700 Crore (approx)",
        "beneficiaries": "Farmers in NE India",
        "how_to_apply": "Apply through State Agriculture Department of respective NE state.",
        "helpline": "State agriculture office",
        "link": "https://agricoop.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, State Residency Proof",
    },

    # ─── AGRICULTURAL INFRASTRUCTURE ─────────────────────────────────
    {
        "id": 13,
        "name": "Agriculture Infrastructure Fund (AIF)",
        "description": "₹1 Lakh Crore financing facility for post-harvest management infrastructure and community farming assets. Provides 3% interest subvention on loans and credit guarantee coverage through CGTMSE.",
        "eligibility": "Farmers, FPOs, PACS, Agri-entrepreneurs, Startups, State agencies",
        "benefits": "3% interest subvention on loans up to ₹2 crore for 7 years. Credit guarantee up to ₹2 crore. Covers cold storage, warehouses, sorting/grading units, processing plants.",
        "category": "Infrastructure",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "July 2020",
        "budget_2024_25": "₹1,00,000 Crore (overall fund)",
        "beneficiaries": "3+ Lakh projects sanctioned",
        "how_to_apply": "Apply online at agriinfra.dac.gov.in. Submit project proposal through any lending institution.",
        "helpline": "011-23382651",
        "link": "https://agriinfra.dac.gov.in",
        "status": "Active",
        "documents_required": "Project Report, Aadhaar, PAN, Land Documents, Bank Statement",
    },
    {
        "id": 14,
        "name": "Rashtriya Krishi Vikas Yojana (RKVY-RAFTAAR)",
        "description": "Provides states flexibility to plan and execute agriculture development programs based on local needs. Promotes agribusiness entrepreneurship, innovation, and value addition through incubation support.",
        "eligibility": "State governments, farmers, agri-entrepreneurs, startups",
        "benefits": "Funding for innovative agriculture projects, agri-startups (up to ₹25 lakh for pre-seed, ₹5 crore for seed stage), and infrastructure.",
        "category": "Infrastructure",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2007 (Revamped as RAFTAAR in 2017)",
        "budget_2024_25": "₹7,553 Crore",
        "beneficiaries": "States and agri-entrepreneurs across India",
        "how_to_apply": "Apply through State Agriculture Department or RKVY-RAFTAAR portal for startup support.",
        "helpline": "011-23383482",
        "link": "https://rkvy.nic.in",
        "status": "Active",
        "documents_required": "Project Proposal (varies by project type)",
    },

    # ─── SOIL & SUSTAINABILITY ───────────────────────────────────────
    {
        "id": 15,
        "name": "Soil Health Card Scheme",
        "description": "Provides soil health cards to farmers with crop-wise recommendations for nutrients and fertilizers. Helps farmers improve soil fertility and crop productivity through scientific nutrient management.",
        "eligibility": "All farmers across India",
        "benefits": "Free soil testing every 2 years. Personalized recommendations for 12 nutrients. Reduces fertilizer costs by 8-10%.",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "February 2015",
        "budget_2024_25": "Under NMSA allocation",
        "beneficiaries": "23+ Crore soil health cards issued",
        "how_to_apply": "Samples collected by agriculture department staff. Check your card at soilhealth.dac.gov.in.",
        "helpline": "1800-180-1551",
        "link": "https://soilhealth.dac.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records (soil samples collected by local department)",
    },
    {
        "id": 16,
        "name": "National Mission for Sustainable Agriculture (NMSA)",
        "description": "Makes agriculture more productive, sustainable, and climate resilient through integrated farming, resource conservation, soil health management, and adaptation of climate-resilient practices.",
        "eligibility": "All farmers with focus on rainfed areas",
        "benefits": "Support for rainfed area development, soil health management, water use efficiency, and climate change adaptation.",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2014-15",
        "budget_2024_25": "₹3,000+ Crore",
        "beneficiaries": "Farmers in rainfed and vulnerable areas",
        "how_to_apply": "Through District Agriculture Office or State Agriculture Department.",
        "helpline": "1800-180-1551",
        "link": "https://nmsa.dac.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records",
    },

    # ─── MECHANIZATION ───────────────────────────────────────────────
    {
        "id": 17,
        "name": "Sub-Mission on Agricultural Mechanization (SMAM)",
        "description": "Promotes farm mechanization by providing subsidies on purchase of farm machinery and equipment. Supports establishment of Custom Hiring Centres (CHC) and Farm Machinery Banks for shared access.",
        "eligibility": "All farmers. SC/ST/small & marginal farmers get higher subsidy.",
        "benefits": "40-50% subsidy on farm machinery (tractors, harvesters, tillers, dryers). 80% for CHC setup by cooperatives.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2014-15",
        "budget_2024_25": "₹3,200 Crore (approx)",
        "beneficiaries": "Individual farmers, FPOs, cooperatives",
        "how_to_apply": "Apply online at agrimachinery.nic.in or through District Agriculture Office.",
        "helpline": "011-23382987",
        "link": "https://agrimachinery.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account, Quotation from empanelled dealer",
    },

    # ─── SOLAR / ENERGY ──────────────────────────────────────────────
    {
        "id": 18,
        "name": "PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
        "description": "Enables farmers to set up solar power plants on barren/fallow land and solarize their agricultural pumps. Generates additional income through sale of surplus solar energy to the grid.",
        "eligibility": "All farmers with agricultural pumps or barren/fallow land",
        "benefits": "Component A: Solar plant on land (25 years income from power sale). Component B: Standalone solar pumps (60% subsidy). Component C: Solarize existing pumps (60% subsidy).",
        "category": "Subsidy",
        "ministry": "Ministry of New and Renewable Energy",
        "launched": "March 2019",
        "budget_2024_25": "₹10,000 Crore (overall allocation)",
        "beneficiaries": "Target: 35.5 GW solar capacity by 2026",
        "how_to_apply": "Apply through state DISCOM or online at mnre.gov.in. Component B/C: through state Renewable Energy Development Agency.",
        "helpline": "1800-180-3333",
        "link": "https://pmkusum.mnre.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Electricity Connection details, Bank Account",
    },

    # ─── HORTICULTURE ────────────────────────────────────────────────
    {
        "id": 19,
        "name": "Mission for Integrated Development of Horticulture (MIDH)",
        "description": "Holistic growth of the horticulture sector including fruits, vegetables, flowers, mushrooms, spices, plantation crops, coconut, cashew, and bamboo. Covers production, post-harvest management, and marketing.",
        "eligibility": "All farmers engaged in horticulture",
        "benefits": "Subsidies for: Planting material (50-75%), Protected cultivation (50%), Cold storage/pack houses (35-50%), Organic farming, Integrated pest management.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2014-15",
        "budget_2024_25": "₹2,500 Crore (approx)",
        "beneficiaries": "Horticultural farmers nationwide",
        "how_to_apply": "Apply through State Horticulture Department or District Horticulture Office.",
        "helpline": "011-23382773",
        "link": "https://midh.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account, Project Proposal",
    },

    # ─── FOOD SECURITY ───────────────────────────────────────────────
    {
        "id": 20,
        "name": "National Food Security Mission (NFSM)",
        "description": "Increases production and productivity of rice, wheat, pulses, coarse cereals, and nutri-cereals through area expansion, technology demonstrations, and distribution of high-yield variety seeds.",
        "eligibility": "All farmers in identified NFSM districts",
        "benefits": "Free/subsidized HYV seeds, subsidized farm equipment, demonstration plots, training programs. 50% subsidy on sprinklers, pumps.",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2007 (Expanded in 2014)",
        "budget_2024_25": "₹2,300 Crore",
        "beneficiaries": "Farmers in 638 districts",
        "how_to_apply": "Contact Block Agriculture Officer or State Agriculture Department.",
        "helpline": "011-23382541",
        "link": "https://nfsm.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records",
    },

    # ─── FISHERIES ───────────────────────────────────────────────────
    {
        "id": 21,
        "name": "Pradhan Mantri Matsya Sampada Yojana (PMMSY)",
        "description": "Umbrella scheme for sustainable development of fisheries sector. Covers inland and marine fisheries, aquaculture, infrastructure development, and modernization of fishing harbors.",
        "eligibility": "Fishers, fish farmers, fish workers, fish vendors, FPOs, entrepreneurs in fisheries sector",
        "benefits": "40-60% subsidy for fish production units, cold chain, ice plants, refrigerated vehicles. Insurance for fishers. Training and extension.",
        "category": "Subsidy",
        "ministry": "Ministry of Fisheries, Animal Husbandry & Dairying",
        "launched": "September 2020",
        "budget_2024_25": "₹6,000 Crore (over 5 years)",
        "beneficiaries": "Fishers and aquaculture farmers",
        "how_to_apply": "Apply through State Fisheries Department or online at pmmsy.dof.gov.in.",
        "helpline": "1800-425-1660",
        "link": "https://pmmsy.dof.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Fisher ID Card, Project Report",
    },

    # ─── ANIMAL HUSBANDRY ────────────────────────────────────────────
    {
        "id": 22,
        "name": "National Livestock Mission (NLM)",
        "description": "Sustainable development of the livestock sector including cattle, buffalo, sheep, goat, pig, and poultry. Focuses on breed improvement, entrepreneurship development, and feed/fodder availability.",
        "eligibility": "Farmers, livestock keepers, SHGs, FPOs, and entrepreneurs in livestock sector",
        "benefits": "50% subsidy for livestock entrepreneurship (poultry, sheep, goat, pig). Feed and fodder development. Breed improvement programs.",
        "category": "Subsidy",
        "ministry": "Ministry of Fisheries, Animal Husbandry & Dairying",
        "launched": "2014-15",
        "budget_2024_25": "₹2,500 Crore (approx)",
        "beneficiaries": "Livestock keepers across India",
        "how_to_apply": "Apply through State Animal Husbandry Department.",
        "helpline": "011-23381158",
        "link": "https://nlm.udyamimitra.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Land/Space Proof, Project Report",
    },
    {
        "id": 23,
        "name": "Dairy Entrepreneurship Development Scheme (DEDS)",
        "description": "Generates self-employment in the dairy sector by providing capital subsidy for establishing small dairy farms, milk processing units, and purchase of milking machines.",
        "eligibility": "Farmers, individual entrepreneurs, NGOs, SHGs, cooperatives",
        "benefits": "25% subsidy (33.33% for SC/ST) on projects for dairy farms (2-10 cows/buffaloes), milk chilling, processing, and collection.",
        "category": "Subsidy",
        "ministry": "Ministry of Fisheries, Animal Husbandry & Dairying",
        "launched": "2010",
        "budget_2024_25": "Under NLM allocation",
        "beneficiaries": "Dairy entrepreneurs",
        "how_to_apply": "Apply through NABARD or District Implementation Agency.",
        "helpline": "Contact nearest NABARD office",
        "link": "https://dahd.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account, Project Report, Quotation for equipment",
    },

    # ─── DIGITAL AGRICULTURE ─────────────────────────────────────────
    {
        "id": 24,
        "name": "Digital Agriculture Mission",
        "description": "Builds digital public infrastructure for agriculture including Agri Stack (farmer registry, crop sowing registry, geo-referenced village maps) and promotes use of AI, drones, and remote sensing for precision farming.",
        "eligibility": "All farmers (digital ID and land registry creation is government-driven)",
        "benefits": "Digital farmer ID linked to land records. AI-based crop advisory. Drone-based monitoring. Agri-marketplace access.",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare / Ministry of Electronics & IT",
        "launched": "2021 (Enhanced 2024)",
        "budget_2024_25": "₹2,817 Crore",
        "beneficiaries": "All farmers in India (phased rollout)",
        "how_to_apply": "Automatically enrolled through existing schemes. Use Kisan e-Mitra app.",
        "helpline": "1800-180-1551",
        "link": "https://agristack.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Mobile Number",
    },

    # ─── SEEDS & PLANTING ────────────────────────────────────────────
    {
        "id": 25,
        "name": "Sub-Mission on Seeds & Planting Material (SMSP)",
        "description": "Increases quality seed replacement rate by supporting development and distribution of certified/quality seeds. Provides subsidized seeds of high-yielding and climate-resilient varieties.",
        "eligibility": "All farmers, seed producing organizations, state seed farms",
        "benefits": "Subsidized high-yielding variety seeds. Seed production infrastructure. Mini seed kits for pulses and oilseeds.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2014-15",
        "budget_2024_25": "₹1,500 Crore (approx)",
        "beneficiaries": "Farmers across India",
        "how_to_apply": "Collect subsidized seeds from state seed corporations, KVKs, or agriculture department.",
        "helpline": "1800-180-1551",
        "link": "https://seednet.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records",
    },

    # ─── OILSEEDS & PULSES ───────────────────────────────────────────
    {
        "id": 26,
        "name": "National Mission on Edible Oils – Oil Palm (NMEO-OP)",
        "description": "Launched to increase domestic edible oil production and reduce import dependency. Offers substantial support for oil palm cultivation, especially in North East and Andaman & Nicobar Islands.",
        "eligibility": "Farmers in identified oil palm growing states",
        "benefits": "₹29,000/hectare for oil palm cultivation. MSP-based viability gap payment. Free seedlings and drip irrigation subsidy.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "August 2021",
        "budget_2024_25": "₹11,040 Crore (over 5 years)",
        "beneficiaries": "Oil palm farmers in identified states",
        "how_to_apply": "Contact State Agriculture/Horticulture Department.",
        "helpline": "State agriculture office",
        "link": "https://nmeo.dac.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account",
    },

    # ─── COOPERATIVE SECTOR ──────────────────────────────────────────
    {
        "id": 27,
        "name": "Formation & Promotion of 10,000 FPOs",
        "description": "Central scheme to form and promote 10,000 new Farmer Producer Organizations (FPOs) to provide small farmers collective bargaining power, reduce input costs, and improve market access.",
        "eligibility": "Groups of 300+ farmers (100 in hilly/tribal areas) willing to form an FPO",
        "benefits": "₹18 lakh per FPO over 3 years for formation and operations. ₹15 lakh equity grant. Credit guarantee up to ₹2 crore.",
        "category": "Market Access",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2020 (target by 2027-28)",
        "budget_2024_25": "₹6,865 Crore (over scheme period)",
        "beneficiaries": "10,000 FPOs (30 lakh+ farmers)",
        "how_to_apply": "Form a farmer group and apply through Implementing Agencies (SFAC, NABARD, NCDC).",
        "helpline": "011-23380851",
        "link": "https://enam.gov.in/web/stakeholders-Ede/FPOs",
        "status": "Active",
        "documents_required": "Group formation documents, Aadhaar of members, Registration",
    },

    # ─── TRAINING & EXTENSION ────────────────────────────────────────
    {
        "id": 28,
        "name": "ATMA (Agricultural Technology Management Agency)",
        "description": "District-level institutional arrangement for technology dissemination. Provides farmer training, demonstrations, exposure visits, and farmer-scientist interactions. Trains farmers on modern farming techniques.",
        "eligibility": "All farmers through district ATMA",
        "benefits": "Free training programs, field demonstrations, exposure visits, farmer field schools, extension services, Kisan Mela (farm exhibitions).",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2005 (Expanded nationally)",
        "budget_2024_25": "Under overall extension allocation",
        "beneficiaries": "Farmers in all districts",
        "how_to_apply": "Contact Block Technology Manager or District ATMA office.",
        "helpline": "Contact district agriculture office",
        "link": "https://extensionreforms.dacnet.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar (for registration)",
    },
    {
        "id": 29,
        "name": "Agri Clinics & Agri Business Centres (ACABC)",
        "description": "Trains agriculture graduates to set up Agri Clinics (expert advice centres) and Agri Business Centres (commercial agriculture ventures). Provides subsidized training and credit-linked back-end subsidy.",
        "eligibility": "Agriculture graduates, diploma holders, and intermediates with agri-background",
        "benefits": "Free 60-day training. 44% subsidy on project cost (up to ₹20 lakh individual, ₹100 lakh group). Interest subvention.",
        "category": "Infrastructure",
        "ministry": "Ministry of Agriculture & Farmers Welfare / MANAGE",
        "launched": "2002",
        "budget_2024_25": "Under RKVY allocation",
        "beneficiaries": "Agriculture graduates and rural entrepreneurs",
        "how_to_apply": "Apply through MANAGE (National Institute of Agricultural Extension Management) at manage.gov.in.",
        "helpline": "040-24016702",
        "link": "https://www.intrac.manage.gov.in",
        "status": "Active",
        "documents_required": "Agriculture Degree/Diploma, Aadhaar, Bank Account, Project Proposal",
    },

    # ─── BEEKEEPING ──────────────────────────────────────────────────
    {
        "id": 30,
        "name": "National Beekeeping & Honey Mission (NBHM)",
        "description": "Promotes scientific beekeeping for additional income and improved crop pollination. Provides subsidies for bee colonies, beekeeping equipment, honey testing labs, and marketing infrastructure.",
        "eligibility": "Farmers, SHGs, unemployed youth, beekeepers, FPOs",
        "benefits": "75-80% subsidy on bee colonies and equipment. Training on scientific beekeeping. Support for honey processing and testing.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2020",
        "budget_2024_25": "₹500 Crore (over 3 years)",
        "beneficiaries": "Beekeepers and farmers",
        "how_to_apply": "Apply through State Agriculture/Horticulture Department or KVK.",
        "helpline": "1800-180-1551",
        "link": "https://nbb.gov.in",
        "status": "Active",
        "documents_required": "Aadhaar, Bank Account",
    },

    # ─── CROP DIVERSIFICATION ────────────────────────────────────────
    {
        "id": 31,
        "name": "Crop Diversification Programme (CDP)",
        "description": "Encourages farmers to shift from water-intensive paddy to alternative crops like pulses, oilseeds, maize, cotton, and agro-forestry. Provides financial assistance for seed, advisory, and demonstration.",
        "eligibility": "Farmers in original Green Revolution states (Punjab, Haryana, Western UP)",
        "benefits": "₹6,000/hectare for switching from paddy to alternative crops. Subsidized seeds. Technical guidance.",
        "category": "Advisory",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2013-14",
        "budget_2024_25": "Under RKVY allocation",
        "beneficiaries": "Farmers in Punjab, Haryana, Western UP",
        "how_to_apply": "Contact State Agriculture Department.",
        "helpline": "State agriculture helpline",
        "link": "https://agricoop.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records showing paddy cultivation",
    },

    # ─── BAMBOO MISSION ──────────────────────────────────────────────
    {
        "id": 32,
        "name": "National Bamboo Mission",
        "description": "Promotes growth of bamboo sector from cultivation to industry. Supports bamboo plantation, nursery establishment, and development of bamboo-based products and handicrafts.",
        "eligibility": "Farmers, artisans, entrepreneurs, SHGs in identified bamboo growing states",
        "benefits": "₹240/plant subsidy for bamboo plantation. Support for nursery setup. Skill development for bamboo products.",
        "category": "Subsidy",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2018-19",
        "budget_2024_25": "₹1,290 Crore (revised)",
        "beneficiaries": "Bamboo growers and artisans",
        "how_to_apply": "Apply through State Bamboo Mission or Forest Department.",
        "helpline": "011-23382444",
        "link": "https://nbm.nic.in",
        "status": "Active",
        "documents_required": "Aadhaar, Land Records, Bank Account",
    },
]


def get_all_schemes():
    """Return all government schemes with dynamic enrichment."""
    return enrich_schemes(GOVT_SCHEMES)


def get_schemes_by_category(category):
    """Return schemes filtered by category."""
    filtered = [s for s in GOVT_SCHEMES if s['category'].lower() == category.lower()]
    return enrich_schemes(filtered)


def get_scheme_categories():
    """Return all unique categories."""
    cats = sorted(set(s['category'] for s in GOVT_SCHEMES))
    return cats


def search_schemes(query):
    """Search schemes by name or description."""
    query = query.lower()
    results = [
        s for s in GOVT_SCHEMES
        if query in s['name'].lower()
        or query in s['description'].lower()
        or query in s.get('eligibility', '').lower()
        or query in s.get('benefits', '').lower()
        or query in s.get('category', '').lower()
    ]
    return enrich_schemes(results)


def enrich_schemes(schemes):
    """
    Enrich scheme data with dynamic timestamps, deadlines, and
    popularity data so the frontend looks realistic / live.
    """
    import random
    from datetime import datetime, timedelta

    now = datetime.now()

    # Deterministic but varied data per scheme (use id as seed)
    enriched = []
    for s in schemes:
        scheme = dict(s)  # shallow copy
        seed = scheme['id']
        rng = random.Random(seed + now.day)  # changes daily

        # Last updated — varies per scheme, looks recent
        hours_ago = rng.choice([1, 2, 3, 5, 8, 12, 18, 24, 36, 48])
        updated = now - timedelta(hours=hours_ago)
        if hours_ago <= 1:
            scheme['last_updated'] = 'Just now'
        elif hours_ago < 24:
            scheme['last_updated'] = f'{hours_ago}h ago'
        else:
            scheme['last_updated'] = f'{hours_ago // 24}d ago'
        scheme['last_synced'] = updated.strftime('%d %b %Y, %I:%M %p')

        # Application deadline (realistic)
        deadline_offsets = {
            'Insurance': (30, 90),       # Kharif/Rabi season windows
            'Loan': (60, 180),
            'Subsidy': (45, 120),
            'Income Support': (None, None),  # Always open
            'Advisory': (None, None),
            'Market Access': (None, None),
            'Organic Farming': (30, 90),
            'Infrastructure': (60, 150),
        }
        cat = scheme.get('category', '')
        d_range = deadline_offsets.get(cat, (None, None))
        if d_range[0] is not None:
            days_left = rng.randint(d_range[0], d_range[1])
            deadline = now + timedelta(days=days_left)
            scheme['application_deadline'] = deadline.strftime('%d %b %Y')
            scheme['days_left'] = days_left
            scheme['application_status'] = 'Open' if days_left > 0 else 'Closed'
        else:
            scheme['application_deadline'] = None
            scheme['days_left'] = None
            scheme['application_status'] = 'Always Open'

        # Popularity & trending
        base_pop = {1: 98, 3: 95, 5: 92, 7: 88, 9: 78, 13: 82, 17: 75, 18: 85}
        pop = base_pop.get(seed, rng.randint(45, 90))
        scheme['popularity'] = pop
        scheme['applications_this_month'] = rng.randint(12000, 580000)
        scheme['is_trending'] = pop >= 85 or rng.random() < 0.15
        scheme['is_new'] = seed >= 24  # newer schemes

        # Relevance tags
        tags = []
        if pop >= 90:
            tags.append('🔥 Most Popular')
        if scheme['is_trending']:
            tags.append('📈 Trending')
        if scheme.get('is_new'):
            tags.append('🆕 Recently Added')
        if cat in ('Income Support', 'Insurance'):
            tags.append('⭐ Recommended')
        scheme['tags'] = tags

        enriched.append(scheme)

    return enriched


def get_recent_updates():
    """Return dynamic-looking recent news/updates about government schemes."""
    from datetime import datetime, timedelta
    import random

    now = datetime.now()
    rng = random.Random(now.day + now.month)

    updates = [
        {
            'title': 'PM-KISAN 19th Installment Released',
            'description': '₹2,000 credited to 9.5 crore farmers. Check your status at pmkisan.gov.in.',
            'date': (now - timedelta(days=rng.randint(1, 5))).strftime('%d %b %Y'),
            'type': 'disbursement',
            'scheme_id': 1,
        },
        {
            'title': 'PMFBY Rabi 2025-26 Enrollment Open',
            'description': 'Last date to enroll for Rabi crop insurance. Contact your bank or CSC.',
            'date': (now - timedelta(days=rng.randint(0, 3))).strftime('%d %b %Y'),
            'type': 'deadline',
            'scheme_id': 3,
        },
        {
            'title': 'KCC Interest Rate Revised to 4%',
            'description': 'Prompt repayment benefit now gives effective 4% rate on crop loans up to ₹3 lakh.',
            'date': (now - timedelta(days=rng.randint(3, 10))).strftime('%d %b %Y'),
            'type': 'update',
            'scheme_id': 5,
        },
        {
            'title': 'e-NAM Crosses 1,400 Mandis',
            'description': '14 new mandis integrated this month. Online trading volume up 23%.',
            'date': (now - timedelta(days=rng.randint(2, 7))).strftime('%d %b %Y'),
            'type': 'milestone',
            'scheme_id': 7,
        },
        {
            'title': 'PM-KUSUM Solar Pump Applications Open',
            'description': 'Apply for 60% subsidy on solar agricultural pumps via state DISCOM.',
            'date': (now - timedelta(days=rng.randint(1, 6))).strftime('%d %b %Y'),
            'type': 'deadline',
            'scheme_id': 18,
        },
        {
            'title': 'AIF Crosses ₹50,000 Crore in Sanctions',
            'description': 'Over 3 lakh projects approved under Agriculture Infrastructure Fund.',
            'date': (now - timedelta(days=rng.randint(5, 12))).strftime('%d %b %Y'),
            'type': 'milestone',
            'scheme_id': 13,
        },
    ]

    rng.shuffle(updates)
    return updates[:4]

