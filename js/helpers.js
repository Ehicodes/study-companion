const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]

//Changing "19:00" to "7:00PM"
    const formatTime = function(time) {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12? "PM" : "AM"
    const hour12 = hours % 12 || 12 //0 and 12 would give 0, but a clock says 12
    return `${hour12}:${String(minutes).padStart(2, 0)} ${period}`
}

const formatDuration  = function(minutes) {
    if (minutes < 60) return `${minutes} min`

    const hours =  minutes / 60
    return hours === 1 ? "1 hour" : `${hours} hours`
}
