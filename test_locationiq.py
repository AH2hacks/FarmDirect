"""Quick test for LocationIQ routing API."""
import requests

API_KEY = 'pk.0bd4391898c0eccde8b161afc6576ca3'

# Indore to Bhopal
coords = '75.868,22.720;77.412,23.259'
resp = requests.get(
    f'https://us1.locationiq.com/v1/directions/driving/{coords}',
    params={'key': API_KEY, 'overview': 'full', 'geometries': 'geojson'},
    timeout=10
)

print(f'Status: {resp.status_code}')
if resp.status_code == 200:
    data = resp.json()
    route = data['routes'][0]
    dist_km = route['distance'] / 1000
    dur_min = route['duration'] / 60
    points = len(route['geometry']['coordinates'])
    print(f'Distance: {dist_km:.1f} km (real road distance)')
    print(f'Duration: {dur_min:.0f} min')
    print(f'Route geometry: {points} coordinate points')
    print('SUCCESS - LocationIQ routing works!')
else:
    print(f'Error: {resp.text}')
