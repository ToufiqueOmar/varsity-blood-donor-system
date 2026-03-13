import urllib.request
from bs4 import BeautifulSoup

url = "https://just.edu.bd/departments"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req).read()

soup = BeautifulSoup(html, 'html.parser')

depts = []
for a in soup.find_all('a'):
    href = a.get('href', '')
    if '/departments/' in href and href != 'https://just.edu.bd/departments':
        name = a.get_text(strip=True)
        if name and name not in depts:
            depts.append(name)

print("DEPARTMENTS:")
for d in depts:
    print(d)
