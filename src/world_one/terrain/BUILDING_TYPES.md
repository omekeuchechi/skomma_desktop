# Building Types Reference

This document describes all available building types for procedural roof generation in the Skomma world.

## Usage

Building types are specified using the `roofType` property in the `BuildingRoof` configuration:

```typescript
{
  position: { x: 0, y: 0 },
  width: 400,
  height: 300,
  hasDoor: true,
  doorPosition: { x: 0, y: 150 },
  roofType: 'bungalow',
  roofColor: '#8B4513',
  building_name: 'My Building'
}
```

## Property: `roofType`

The `roofType` property accepts the following values:

### Residential Buildings

#### `bungalow`
- **Description**: Single-story home with all living spaces on one level
- **Visual Features**: Detailed room divisions, entrance door, chimney, garden area, border
- **Use Case**: Compact residential units

#### `detached`
- **Description**: Standalone building with no shared walls
- **Visual Features**: Main building with green compound border indicating surrounding space
- **Use Case**: Private residences with compound space

#### `semi-detached`
- **Description**: Two homes joined by a single shared wall
- **Visual Features**: Divided in the middle with a shared wall line
- **Use Case**: Paired residential units

#### `terraced`
- **Description**: Three or more homes joined in a row by shared side walls
- **Visual Features**: Multiple vertical dividers indicating connected units
- **Use Case**: Townhouses or row houses

#### `apartment`
- **Description**: Individual living units stacked or placed side-by-side
- **Visual Features**: Grid pattern showing floor and unit divisions
- **Use Case**: Multi-story residential buildings

#### `maisonette`
- **Description**: Multi-floor residential unit with internal staircase
- **Visual Features**: Horizontal divider showing floors, private entrance
- **Use Case**: Two-story apartments with private access

#### `penthouse`
- **Description**: High-end residence on the top floor
- **Visual Features**: Gold luxury border, terrace area indicated in green
- **Use Case**: Premium residential units

#### `mansion`
- **Description**: Large luxury residence with expansive living areas
- **Visual Features**: Multiple room sections, grand entrance, compound border
- **Use Case**: High-end luxury homes

### Commercial & Public Buildings

#### `shopping-center`
- **Description**: Large retail complex with multiple shops
- **Visual Features**: Shop units with entrances, central corridor, HVAC units, signage poles
- **Use Case**: Malls and retail complexes

#### `hotel`
- **Description**: Accommodation building with multiple rooms
- **Visual Features**: Room grid pattern, lobby entrance
- **Use Case**: Hospitality buildings

#### `school`
- **Description**: Educational institution
- **Visual Features**: Classroom divisions, playground area
- **Use Case**: Schools and educational facilities

#### `hospital`
- **Description**: Medical facility
- **Visual Features**: Light blue window grid, blue entrance door, simple border
- **Use Case**: Healthcare buildings

#### `church`
- **Description**: Christian place of worship
- **Visual Features**: Nave structure, cross symbol on top
- **Use Case**: Churches

#### `mosque`
- **Description**: Islamic place of worship
- **Visual Features**: Dome, minarets on sides
- **Use Case**: Mosques

#### `stadium`
- **Description**: Sports complex
- **Visual Features**: Oval green field, seating areas
- **Use Case**: Sports arenas and stadiums

### Industrial & Utility Buildings

#### `factory`
- **Description**: Industrial manufacturing building
- **Visual Features**: Chimney, industrial structure outline
- **Use Case**: Manufacturing facilities

#### `warehouse`
- **Description**: Storage facility
- **Visual Features**: Loading bay, storage sections
- **Use Case**: Distribution centers

#### `refinery`
- **Description**: Petroleum processing facility
- **Visual Features**: Storage tanks, connecting pipes
- **Use Case**: Oil and gas processing

#### `power-station`
- **Description**: Electricity generation facility
- **Visual Features**: Cooling towers, transmission lines
- **Use Case**: Power plants

### Law Enforcement

#### `cyber-police`
- **Description**: Cyber Police of Skomma - tech-themed police station
- **Visual Features**: Cyber grid pattern, central badge/logo, multiple antennas, satellite dishes, server equipment racks, blinking lights, secure entrance
- **Use Case**: Law enforcement building in Skomma world

### High-Rise Buildings

#### `tower`
- **Description**: Tall standalone structure
- **Visual Features**: Narrow tower with antenna, wider base
- **Use Case**: Communication towers, observation towers

#### `skyscraper`
- **Description**: Very tall multi-story building
- **Visual Features**: Dense window grid, roof structure
- **Use Case**: Office towers, residential high-rises

### Basic Building Types

#### `duplex`
- **Description**: Multi-level home or two separate living units
- **Visual Features**: Two separate sections with divider, vertical texture
- **Use Case**: Duplex homes, triplexes, quadplexes

#### `small`
- **Description**: Simple small building or shop
- **Visual Features**: Rectangle with border and door indicator
- **Use Case**: Small shops, guard houses

#### `shop`
- **Description**: Retail storefront
- **Visual Features**: Red/white striped awning, shop entrance, display windows, AC unit on roof
- **Use Case**: Individual retail shops

#### `office`
- **Description**: Office building
- **Visual Features**: Detailed window grid, HVAC units on roof, antenna/mast, internet satellite dish
- **Use Case**: Commercial office buildings

#### `custom`
- **Description**: Generic building type
- **Visual Features**: Simple rectangle with border
- **Use Case**: Custom buildings, fallback option

## Property: `roofColor`

The `roofColor` property allows you to customize the building's color:

```typescript
roofColor: '#8B4513'  // Brown
roofColor: '#2c3e50'  // Dark blue-gray
roofColor: '#20ad2c'  // Green
```

## Property: `vfx`

The `vfx` property adds visual effects to buildings to make the world more realistic:

### Available VFX Types

#### `smoke`
- **Description**: Rising smoke particles from roof
- **Use Case**: Industrial buildings, factories, chimneys
- **Visual**: Grey particles rising and fading

#### `steam`
- **Description**: Steam from HVAC or industrial equipment
- **Use Case**: Power stations, refineries, buildings with HVAC
- **Visual**: White/grey steam rising slowly

#### `sparks`
- **Description**: Electrical sparks or industrial sparks
- **Use Case**: Power stations, factories, electrical equipment
- **Visual**: Yellow/orange sparks emitting outward

#### `data-stream`
- **Description**: Digital data streams for tech buildings
- **Use Case**: Cyber police, tech companies, server buildings
- **Visual**: Cyan digital particles streaming upward

#### `none`
- **Description**: No visual effects
- **Use Case**: Default behavior

### Example Usage

```typescript
{
  roofType: 'factory',
  roofColor: '#78909C',
  vfx: 'smoke'
}
```

```typescript
{
  roofType: 'cyber-police',
  roofColor: '#1A237E',
  vfx: 'data-stream'
}
```

## Procedural vs Image-Based Buildings

You can use either procedural generation or image-based roofs:

**Procedural Generation:**
```typescript
{
  roofType: 'bungalow',
  roofColor: '#8B4513'
}
```

**Image-Based:**
```typescript
{
  image: 'duplex_roof2'
}
```

## Example Configurations

### Residential Bungalow
```typescript
{
  position: { x: 0, y: 0 },
  width: 300,
  height: 250,
  hasDoor: true,
  doorPosition: { x: 0, y: 125 },
  roofType: 'bungalow',
  roofColor: '#D2691E',
  building_name: 'Family Home'
}
```

### Shopping Center
```typescript
{
  position: { x: 0, y: 0 },
  width: 600,
  height: 400,
  hasDoor: true,
  doorPosition: { x: 0, y: 200 },
  roofType: 'shopping-center',
  roofColor: '#ECEFF1',
  building_name: 'City Mall'
}
```

### Hospital
```typescript
{
  position: { x: 0, y: 0 },
  width: 500,
  height: 400,
  hasDoor: true,
  doorPosition: { x: 0, y: 200 },
  roofType: 'hospital',
  roofColor: '#FFFFFF',
  building_name: 'General Hospital'
}
```

### Cyber Police Station
```typescript
{
  position: { x: 0, y: 0 },
  width: 600,
  height: 450,
  hasDoor: true,
  doorPosition: { x: 0, y: 225 },
  roofType: 'cyber-police',
  roofColor: '#1A237E',
  vfx: 'data-stream',
  building_name: 'Cyber Police Station'
}
```

## Notes

- All building types are designed for top-down 2D view
- Procedural roofs automatically include collision detection
- Building dimensions can be customized via `width` and `height` properties
- Building names and cursor indicators are supported for all types
