#!/usr/bin/env bash
# Adds a council, categories and sample reports to the local AduanKu database.
# Run from the repo root after "docker compose up -d". Safe to run again.
set -e
cd "$(dirname "$0")"

SITE=${SITE:-http://localhost:8000}
psql() { docker compose exec -T postgres psql -q -U postgres -d fixmystreet "$@"; }

psql < seed.sql

have=$(psql -tA -c "select count(*) from problem where title = 'Large pothole near the bus stop'")
if [ "$have" != "0" ]; then
  echo "Sample reports already there."
  exit 0
fi

report() {
  local lat=$1 lon=$2 cat=$3 title=$4 detail=$5 name=$6 email=$7
  shift 7
  local args=() i=0
  for p in "$@"; do
    if [ $i = 0 ]; then key=photo; else key=photo$i; fi
    args+=(-F "$key=@photos/$p;type=image/jpeg")
    i=$((i + 1))
  done
  curl -s "$SITE/report/new/mobile" \
    --form-string "lat=$lat" --form-string "lon=$lon" --form-string "category=$cat" \
    --form-string "title=$title" --form-string "detail=$detail" \
    --form-string "name=$name" --form-string "email=$email" --form-string "may_show_name=1" --form-string "pc=Kuala Lumpur" \
    "${args[@]}"
  echo " $title"
}

report 3.16090 101.71630 "Pothole" "Large pothole near the bus stop" \
  "There is a deep pothole on the left lane, about 10 metres before the bus stop. It is around one metre wide and fills with water when it rains, so drivers cannot see it. Two motorcyclists nearly fell this morning." \
  "Aina Rahman" "aina@example.com" pothole-3.jpg pothole-21.jpg
report 3.15300 101.70550 "Street light" "Street light not working for a week" \
  "The street light outside the bank has been off every night for about a week. The pavement is very dark and people walk here late after work." \
  "Farid Hakim" "farid@example.com" light-5.jpg
report 3.16280 101.72000 "Rubbish" "Rubbish piling up behind the shop lots" \
  "Bags of rubbish are piling up in the back lane behind the shops. It smells bad and there are rats now." \
  "Tan Mei Ling" "meiling@example.com" rubbish-7.jpg
report 3.15050 101.70900 "Blocked drain" "Blocked drain floods the road when it rains" \
  "The roadside drain is full of leaves and mud. Every time it rains the water comes up onto the road and cars have to slow down." \
  "Ravi Kumar" "ravi@example.com" drain-9.jpg
report 3.17000 101.69300 "Fallen tree" "Fallen tree blocking one lane" \
  "A big tree fell after the storm last night and is blocking the left lane. Traffic is backed up in the morning." \
  "Aina Rahman" "aina@example.com" tree-11.jpg
report 3.14660 101.71100 "Road sign" "Road sign knocked over" \
  "The direction sign at the corner has been knocked over and is lying on the pavement. Visitors keep missing the turn." \
  "Farid Hakim" "farid@example.com" sign-4.jpg
report 3.14900 101.69600 "Graffiti" "Graffiti on the pedestrian bridge" \
  "Someone has sprayed paint all over the walls of the pedestrian bridge." \
  "Tan Mei Ling" "meiling@example.com" graffiti-6.jpg
report 3.17200 101.70500 "Pothole" "Pothole at the traffic light junction" \
  "There is a pothole right where cars stop at the traffic light. Motorcycles swerve around it." \
  "Ravi Kumar" "ravi@example.com" pothole-14.jpg
report 3.14400 101.70600 "Rubbish" "Bins not collected since Monday" \
  "The bins on this road have not been emptied since Monday and are overflowing." \
  "Aina Rahman" "aina@example.com" rubbish-12.jpg
report 3.15900 101.72300 "Street light" "Lamp post flickering at night" \
  "The lamp keeps flickering on and off the whole night." \
  "Farid Hakim" "farid@example.com" light-8.jpg
report 3.17800 101.69000 "Blocked drain" "Drain cover missing near the school" \
  "The metal cover of the drain in front of the school gate is missing. Children walk past here every morning." \
  "Tan Mei Ling" "meiling@example.com"
report 3.11890 101.62160 "Pothole" "Deep pothole in the car park lane" \
  "There is a deep pothole in the lane going into the car park. My tyre got damaged yesterday." \
  "Ravi Kumar" "ravi@example.com"

psql < seed-states.sql
echo "Done. Open $SITE or the new site on http://localhost:8080"
