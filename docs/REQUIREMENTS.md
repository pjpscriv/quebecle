# Québecle - Requirements Document

## Overview
Québecle is a geography-based guessing game inspired by Wordle and Worldle, focused on the 17 administrative regions of Quebec, Canada. Players must guess the correct Quebec region within a limited number of attempts.

## Game Concept
- **Target Audience**: Geography enthusiasts, Quebec residents, and educational users
- **Platform**: Web-based game (HTML/CSS/JavaScript)
- **Game Type**: Daily puzzle with geographic focus

## Core Functionality

### 1. Game Mechanics
- **Objective**: Guess the correct Quebec region, based on an image of geographic boundaries, in 5 attempts or fewer
- **Daily Puzzle**: One region per day, same for all players
- **Input Method**: Text input with autocomplete/dropdown for region names
- **Feedback System**: Visual indicators showing:
  - Correct region (green)
  - Partial information (yellow/orange for proximity or similar characteristics)
  - Incorrect (red/gray)

### 2. Quebec Regions Data
The game must include all 17 administrative regions of Quebec:
1. Bas-Saint-Laurent
2. Saguenay–Lac-Saint-Jean
3. Capitale-Nationale
4. Mauricie
5. Estrie
6. Montréal
7. Outaouais
8. Abitibi-Témiscamingue
9. Côte-Nord
10. Nord-du-Québec
11. Gaspésie–Îles-de-la-Madeleine
12. Chaudière-Appalaches
13. Laval
14. Lanaudière
15. Laurentides
16. Montérégie
17. Centre-du-Québec

### 3. Feedback Mechanisms
For each guess, provide one of two types of feedback. Either:

The guess is correct and the following information is provided:
- **Population Size**: Relative population (larger/smaller)
- **Geographic Features**: Coastal, inland, northern, etc.
- **Major Cities**: Presence of major urban centers
- **Economic Activity**: Primary industries (agriculture, mining, tourism, etc.)

Or, the guess is incorrect, in which case the following information is provided:
- **Geographic Proximity**: Distance/direction to the correct region

### 4. User Interface Requirements

#### 4.1 Game Board
- Clean, minimalist design inspired by Wordle
- SVG preview showing the outline of the region to guess
- Input field with region name suggestions/autocomplete
- Visual grid showing previous guesses and feedback

#### 4.2 Feedback Display
- Color-coded system for different types of feedback
- Icons or symbols for geographic features
- Distance and direction indicators
- Guess counter (attempts remaining)

#### 4.3 Results Screen
- Success/failure message
- Statistics (games played, win percentage, guess distribution)
- Share functionality (spoiler-free results)
- Next game countdown timer

### 5. Technical Requirements

#### 5.1 Frontend
- **Languages**: HTML5, CSS3, JavaScript (ES6+)
- **Responsive Design**: Mobile-friendly interface
- **Browser Compatibility**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **No External Dependencies**: Vanilla JavaScript preferred

#### 5.2 Data Storage
- **Local Storage**: Game statistics, user preferences
- **Daily Seed**: Deterministic daily region selection
- **Region Database**: JSON file with region information
- **Region Boundaries**: 17 SVG files

#### 5.3 Performance
- Fast loading times
- Smooth animations and transitions
- Offline capability (PWA features optional)

### 6. Game Features

#### 6.1 Core Features
- Daily region guessing game
- 5-attempt limit
- Region name input with validation
- Feedback system for guesses
- Win/loss tracking
- Share results functionality

### 7. Content Requirements

#### 7.1 Region Information Database
Each region should include:
- Official name (French)
- Population data
- Geographic coordinates (center point)
- Major cities + populations
- Key geographic features
- Primary economic activities
- Bordering regions

#### 7.2 Language
- Language to be used: French (Quebec standard)
- Proper handling of Quebec French accents and characters

### 8. User Experience

#### 8.1 Mobile Experience
- Touch-friendly interface
- Portrait and landscape orientation support
- Smooth scrolling and interactions


## Conclusion
This requirements document serves as the foundation for developing Québecle. The game should be educational, engaging, and celebrate Quebec's regional diversity while providing an entertaining daily challenge for players.