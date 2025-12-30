// ========================================
// ALTRIUX TIME SYSTEM
// Sistema de tiempo personalizado para Altriux Tribal
// 1 hora real = 2 horas en Altriux
// ========================================

class AltriuxTimeSystem {
    constructor() {
        // Genesis: 15/12/2025 00:00:00 UTC
        this.GENESIS_DATE = new Date('2025-12-15T00:00:00Z');
        
        // Time ratios
        this.REAL_TO_ALTRIUX_RATIO = 2; // 1 real hour = 2 Altriux hours
        this.ALTIRUX_TO_REAL_RATIO = 1 / this.REAL_TO_ALTRIUX_RATIO;
        
        // Altriux calendar configuration
        this.ALTIRUX_HOURS_PER_DAY = 24;
        this.ALTIRUX_DAYS_PER_MONTH = 28; // 4 weeks exactly
        this.ALTIRUX_MONTHS_PER_YEAR = 14; // 14 months per year
        this.ALTIRUX_DAYS_PER_YEAR = this.ALTIRUX_DAYS_PER_MONTH * this.ALTIRUX_MONTHS_PER_YEAR; // 392 days
        
        // Month names (14 months)
        this.ALTIRUX_MONTH_NAMES = [
            'Genesis', 'Firen', 'Aqua', 'Terra', 'Aero', 'Lux', 'Tenebris',
            'Tempus', 'Spatium', 'Vita', 'Mortis', 'Aether', 'Chaos', 'Ordo'
        ];
        
        this.init();
    }
    
    init() {
        console.log('Altriux Time System initialized');
        console.log('Genesis Date:', this.GENESIS_DATE.toISOString());
        console.log('Current Altriux Time:', this.getCurrentAltriuxTime());
    }
    
    // Get current real time
    getCurrentRealTime() {
        return new Date();
    }
    
    // Get current Altriux time
    getCurrentAltriuxTime() {
        const realNow = this.getCurrentRealTime();
        const realElapsed = realNow.getTime() - this.GENESIS_DATE.getTime();
        const altriuxElapsed = realElapsed * this.REAL_TO_ALTRIUX_RATIO;
        
        return new Date(this.GENESIS_DATE.getTime() + altriuxElapsed);
    }
    
    // Convert real time to Altriux time
    realTimeToAltriuxTime(realDate) {
        const realElapsed = realDate.getTime() - this.GENESIS_DATE.getTime();
        const altriuxElapsed = realElapsed * this.REAL_TO_ALTRIUX_RATIO;
        
        return new Date(this.GENESIS_DATE.getTime() + altriuxElapsed);
    }
    
    // Convert Altriux time to real time
    altriuxTimeToRealTime(altriuxDate) {
        const altriuxElapsed = altriuxDate.getTime() - this.GENESIS_DATE.getTime();
        const realElapsed = altriuxElapsed * this.ALTIRUX_TO_REAL_RATIO;
        
        return new Date(this.GENESIS_DATE.getTime() + realElapsed);
    }
    
    // Get Altriux calendar info
    getAltriuxCalendar(altriuxDate = null) {
        const date = altriuxDate || this.getCurrentAltriuxTime();
        
        // Calculate total days since genesis
        const totalDays = Math.floor((date.getTime() - this.GENESIS_DATE.getTime()) / (1000 * 60 * 60 * 24 * this.REAL_TO_ALTRIUX_RATIO));
        
        // Calculate year, month, day
        const year = Math.floor(totalDays / this.ALTIRUX_DAYS_PER_YEAR) + 1; // Year 1 starts at genesis
        const dayOfYear = totalDays % this.ALTIRUX_DAYS_PER_YEAR;
        const month = Math.floor(dayOfYear / this.ALTIRUX_DAYS_PER_MONTH);
        const day = (dayOfYear % this.ALTIRUX_DAYS_PER_MONTH) + 1; // Day 1-28
        
        // Calculate week and day of week (4 weeks per month, 7 days per week)
        const week = Math.floor((day - 1) / 7) + 1; // Week 1-4
        const dayOfWeek = (day - 1) % 7; // Day 0-6 (0 = Monday)
        
        // Calculate hour, minute, second
        const altriuxHours = date.getHours();
        const altriuxMinutes = date.getMinutes();
        const altriuxSeconds = date.getSeconds();
        
        return {
            year,
            month: month + 1, // Month 1-14
            monthName: this.ALTIRUX_MONTH_NAMES[month],
            day,
            week,
            dayOfWeek,
            dayOfYear: dayOfYear + 1,
            hour: altriuxHours,
            minute: altriuxMinutes,
            second: altriuxSeconds,
            totalDays: totalDays + 1,
            
            // Formatted strings
            dateString: `${this.ALTIRUX_MONTH_NAMES[month]} ${day}, ${year} AR`,
            timeString: `${altriuxHours.toString().padStart(2, '0')}:${altriuxMinutes.toString().padStart(2, '0')}:${altriuxSeconds.toString().padStart(2, '0')}`,
            datetimeString: `${this.ALTIRUX_MONTH_NAMES[month]} ${day}, ${year} AR ${altriuxHours.toString().padStart(2, '0')}:${altriuxMinutes.toString().padStart(2, '0')}:${altriuxSeconds.toString().padStart(2, '0')}`
        };
    }
    
    // Get time until next day in Altriux
    getTimeUntilNextDay() {
        const now = this.getCurrentAltriuxTime();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        const diff = tomorrow.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        return { hours, minutes, seconds, totalMs: diff };
    }
    
    // Get time until next month in Altriux
    getTimeUntilNextMonth() {
        const calendar = this.getAltriuxCalendar();
        const daysRemaining = this.ALTIRUX_DAYS_PER_MONTH - calendar.day;
        
        const now = this.getCurrentAltriuxTime();
        const nextMonth = new Date(now);
        nextMonth.setDate(calendar.day + daysRemaining + 1);
        nextMonth.setHours(0, 0, 0, 0);
        
        const diff = nextMonth.getTime() - now.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        return { days, hours, minutes, totalMs: diff };
    }
    
    // Calculate resource generation based on Altriux time
    calculateResourceGeneration(lastCollectionTime, buildingType, level) {
        const now = this.getCurrentAltriuxTime();
        const lastCollection = new Date(lastCollectionTime);
        
        // Calculate time elapsed in Altriux hours
        const altriuxElapsed = (now.getTime() - lastCollection.getTime()) / (1000 * 60 * 60);
        
        // Resource generation rates (per Altriux hour)
        const rates = {
            lumber_mill: { wood: 2 * level },
            quarry: { stone: 1.5 * level },
            farm: { food: 3 * level },
            gold_mine: { gold: 0.5 * level }
        };
        
        const buildingRate = rates[buildingType] || {};
        const resources = {};
        
        Object.keys(buildingRate).forEach(resource => {
            resources[resource] = Math.floor(buildingRate[resource] * altriuxElapsed);
        });
        
        return resources;
    }
    
    // Calculate building construction time in real time
    calculateConstructionTime(buildingType, level) {
        // Base construction times in Altriux hours
        const baseTimes = {
            town_hall: 24,
            lumber_mill: 4,
            quarry: 6,
            farm: 3,
            barracks: 12,
            market: 8
        };
        
        const baseTime = baseTimes[buildingType] || 8;
        const scaledTime = baseTime * Math.pow(1.5, level - 1); // Increase by 50% per level
        
        // Convert to real time
        const realTimeMs = scaledTime * (1000 * 60 * 60) * this.ALTIRUX_TO_REAL_RATIO;
        
        return {
            altriuxHours: scaledTime,
            realMs: realTimeMs,
            realHours: realTimeMs / (1000 * 60 * 60)
        };
    }
    
    // Format time for display
    formatTime(calendar) {
        return {
            short: `${calendar.monthName} ${calendar.day}, ${calendar.year}`,
            long: `${calendar.monthName} ${calendar.day}, ${calendar.year} AR - ${calendar.timeString}`,
            relative: `Año ${calendar.year}, ${calendar.monthName}, Día ${calendar.day}`
        };
    }
    
    // Get season based on Altriux month
    getSeason(month) {
        if (month >= 1 && month <= 3) return 'Primavera';
        if (month >= 4 && month <= 6) return 'Verano';
        if (month >= 7 && month <= 9) return 'Otoño';
        if (month >= 10 && month <= 12) return 'Invierno';
        if (month >= 13 && month <= 14) return 'Época de Tormentas';
        return 'Unknown';
    }
    
    // Check if it's a special day (holiday, event, etc.)
    isSpecialDay(calendar) {
        const specialDays = {
            // Genesis Day - First day of the year
            '1-1': 'Día de Genesis',
            
            // Mid-year celebration
            '7-14': 'Festival del Equinoccio',
            
            // End of year
            '14-28': 'Noche de Reflexión'
        };
        
        const key = `${calendar.month}-${calendar.day}`;
        return specialDays[key] || null;
    }
    
    // Get current time for game mechanics
    getGameTime() {
        const calendar = this.getAltriuxCalendar();
        const timeOfDay = calendar.hour + (calendar.minute / 60) + (calendar.second / 3600);
        
        return {
            calendar,
            timeOfDay, // 0-24
            isDay: timeOfDay >= 6 && timeOfDay < 18,
            isNight: timeOfDay < 6 || timeOfDay >= 18,
            isMidnight: timeOfDay < 1 || timeOfDay >= 23,
            isLunch: timeOfDay >= 12 && timeOfDay < 14,
            season: this.getSeason(calendar.month),
            specialDay: this.isSpecialDay(calendar)
        };
    }
    
    // Update game time display
    updateTimeDisplay() {
        const gameTime = this.getGameTime();
        const timeUntilNextDay = this.getTimeUntilNextDay();
        
        // Update all time displays on the page
        const timeDisplays = document.querySelectorAll('[data-altriux-time]');
        timeDisplays.forEach(display => {
            display.textContent = gameTime.calendar.datetimeString;
        });
        
        const timeUntilDisplays = document.querySelectorAll('[data-time-until-next-day]');
        timeUntilDisplays.forEach(display => {
            display.textContent = `${timeUntilNextDay.hours}h ${timeUntilNextDay.minutes}m`;
        });
        
        const seasonDisplays = document.querySelectorAll('[data-season]');
        seasonDisplays.forEach(display => {
            display.textContent = gameTime.season;
        });
        
        // Update special day indicator
        if (gameTime.specialDay) {
            const specialDayDisplays = document.querySelectorAll('[data-special-day]');
            specialDayDisplays.forEach(display => {
                display.textContent = gameTime.specialDay;
                display.style.display = 'block';
            });
        }
    }
    
    // Start time updates
    startTimeUpdates() {
        this.updateTimeDisplay();
        
        // Update every second (Altriux time)
        setInterval(() => {
            this.updateTimeDisplay();
        }, 1000);
        
        // Update every real minute (for resource generation checks)
        setInterval(() => {
            this.checkResourceGeneration();
        }, 60000);
    }
    
    checkResourceGeneration() {
        // This would be called to check if buildings should generate resources
        // Implementation would depend on the game's state management
        console.log('Checking resource generation...');
    }
    
    // Export time data for save games
    exportTimeData() {
        const gameTime = this.getGameTime();
        return {
            realTime: this.getCurrentRealTime().toISOString(),
            altriuxTime: this.getCurrentAltriuxTime().toISOString(),
            calendar: gameTime.calendar,
            season: gameTime.season,
            specialDay: gameTime.specialDay
        };
    }
    
    // Import time data from save games
    importTimeData(data) {
        // This would be used to restore game state
        const altriuxTime = new Date(data.altriuxTime);
        const realTime = new Date(data.realTime);
        
        // Validate the data
        const expectedRealTime = this.altriuxTimeToRealTime(altriuxTime);
        const timeDiff = Math.abs(realTime.getTime() - expectedRealTime.getTime());
        
        if (timeDiff > 60000) { // Allow 1 minute difference
            console.warn('Time data validation failed, using current time');
            return false;
        }
        
        return true;
    }
}

// Initialize Altriux Time System
let altriuxTime;

document.addEventListener('DOMContentLoaded', () => {
    altriuxTime = new AltriuxTimeSystem();
    altriuxTime.startTimeUpdates();
    
    // Make it globally available
    window.altriuxTime = altriuxTime;
    
    console.log('Altriux Time System ready');
});