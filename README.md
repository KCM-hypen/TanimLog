# My System: TanimLog - Farmer Planting and Harvest Log

**Developer:** Kerth Cris T. Magpulong  
**Section:** BSIT-3D

## The problem in my own words

Farmers in Barangay Pundok often depend on their memory to track planting dates, fertilizer usage, farm activities, and harvested crops. Because their records are not properly organized, it becomes difficult to monitor farm production and calculate crop yields accurately. TanimLog will provide a digital system where farmers can record and manage their farming activities from planting until harvest.

## Roles

| Role | What they can do |
|---|---|
| Farmer | Register and manage their own farm plots, record crop planting activities, update farm activities, and record harvests. |
| Agricultural Technician | View records from all farmers in their assigned area, monitor crop production, and correct inaccurate farm, crop, and harvest records. |

## Resources (my database tables)

| Resource | Fields |
|---|---|
| Users | user_id, full_name, email, password_hash, role |
| Farm Plots | plot_id, farmer_id, plot_name, location, area_hectares |
| Crop Cycles | cycle_id, plot_id, crop_name, variety, planting_date, status |
| Farm Activities | activity_id, cycle_id, activity_type, activity_date, description |
| Harvests | harvest_id, cycle_id, harvest_date, quantity_kg |

## Key feature

TanimLog will automatically calculate the crop yield per hectare using the total harvested quantity divided by the farm plot area. This calculation must also be validated and performed in PHP to ensure accurate results and prevent users from submitting incorrect information through the frontend.

## Rules (who can do what)

1. Farmers can only view, create, update, and delete records belonging to their own farm plots and crop cycles.
2. Farmers can record planting activities, fertilizer usage, irrigation, pesticide application, and harvest information for their own farms.
3. Agricultural technicians can view records from all farmers in their assigned area.
4. Agricultural technicians can correct inaccurate farm, crop, and harvest records.
5. Only authenticated users can access protected system features.
6. The PHP API must verify user roles and ownership before allowing changes to records.