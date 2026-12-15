export const validProjectObject = (object) => {
    const hexColorRegex = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;


    if (!isValidObject(object)) {
        return false;
    }
    else if (!isValidString(object.name)) {
        return false;
    }
    else if (typeof object.color !== "string" || !hexColorRegex.test(object.color)) {
        return false;
    }
    else if (typeof object.isArchived !== "boolean") {
        return false;
    }
    else if (object.progressTracking != null) {
        if (!isValidObject(object.progressTracking)) {
            return false;
        }
        else if (!Number.isSafeInteger(object.progressTracking.goalValue) || object.progressTracking.goalValue < 1) {
            return false;
        }
        else if (!Number.isSafeInteger(object.progressTracking.currentValue) || object.progressTracking.currentValue < 0) {
            return false;
        }
        else if (!isValidString(object.progressTracking.unit)) {
            return false;
        }
    }
    return true;
}



export const isValidObject = (object) => {
    return typeof object === "object" && object !== null && !Array.isArray(object);
}

export const isValidString = (string) => {
    return typeof string === "string" && string.trim().length > 0;
}

export const isValidUUID = (value) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    return typeof value === "string" && uuidRegex.test(value);
}