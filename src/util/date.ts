export function formatDateYMD(date: Date | undefined, withDashes: boolean = false): string {
    if (date === undefined) {
        return '<undefined>';
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    if (withDashes) {
        return `${year}-${month}-${day}`
    } else {
        return `${year}${month}${day}`
    }  
}
