"""Every CSV file the application writes goes through here."""

import csv

# A spreadsheet program treats a cell that starts with one of these as a formula.
TRIGGERS = ("=", "+", "-", "@", "\t", "\r")


def cell(value):
    """Text that would start a formula gets a leading apostrophe; numbers are left alone."""
    if isinstance(value, str) and value.startswith(TRIGGERS):
        return "'" + value
    return value


def writer(handle, **options):
    """A csv.writer whose rows are escaped."""
    inner = csv.writer(handle, **options)

    class Writer:
        def writerow(self, row):
            return inner.writerow([cell(value) for value in row])

        def writerows(self, rows):
            for row in rows:
                self.writerow(row)

    return Writer()
