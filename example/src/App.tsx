import { useState, useMemo } from 'react';
import './App.css'
import { WallpaperCanvas } from './components/WallpaperCanvas';
import { wallpaperGroups } from './wallpaper-data';

// Get the keys of the wallpaper groups for the dropdown
const groupKeys = Object.keys(wallpaperGroups) as (keyof typeof wallpaperGroups)[];

function App() {
  const [selectedGroupKey, setSelectedGroupKey] = useState<keyof typeof wallpaperGroups>('p1');

  const selectedGroup = wallpaperGroups[selectedGroupKey];

  const symmetryInfo = useMemo(() => {
    if (!selectedGroup || !selectedGroup.calculator) {
      return null;
    }
    // @ts-ignore // The calculator functions have compatible signatures
    return selectedGroup.calculator(selectedGroup.params);
  }, [selectedGroup]);

  return (
    <>
      <h1>Wallpaper Groups Visualization</h1>
      <div className="card">
        <label htmlFor="group-select">Select a group: </label>
        <select 
          id="group-select"
          value={selectedGroupKey} 
          onChange={(e) => setSelectedGroupKey(e.target.value as keyof typeof wallpaperGroups)}
        >
          {groupKeys.map(key => (
            <option key={key} value={key}>
              {wallpaperGroups[key].name}
            </option>
          ))}
        </select>
      </div>

      {symmetryInfo ? (
        <WallpaperCanvas 
          width={800} 
          height={600} 
          latticeVectors={symmetryInfo.latticeVectors}
          cellVertices={symmetryInfo.cellVertices}
          motifTransforms={symmetryInfo.motifTransforms}
        />
      ) : (
        <p>Could not calculate symmetry information for this group.</p>
      )}
    </>
  )
}

export default App
