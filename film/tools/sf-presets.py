# List every preset in the MuseScore General Full soundfont -> music/presets.txt ("bank-prog name"), read from the
# RIFF pdta/phdr chunk directly.
import struct, os
sf = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
d = open(sf, 'rb').read(); i = d.find(b'phdr'); n = struct.unpack('<I', d[i + 4:i + 8])[0]; rec = d[i + 8:i + 8 + n]
rows = []
for k in range(0, len(rec) - 38, 38):
    name, prog, bank = struct.unpack('<20sHH', rec[k:k + 24]); rows.append((bank, prog, name.split(b'\0')[0].decode('latin1')))
rows.sort()
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'presets.txt')
open(p, 'w').write('\n'.join(f'{b:03d}-{q:03d} {nm}' for b, q, nm in rows) + '\n'); print(len(rows), 'presets ->', os.path.relpath(p))
