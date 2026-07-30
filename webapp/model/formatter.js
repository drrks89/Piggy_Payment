sap.ui.define([
    "sap/ui/core/format/DateFormat"
], function (DateFormat) {
    "use strict";

    return {

        formatTime: function (oTime) {

            if (!oTime || !oTime.ms) {
                return "";
            }

            var ms = oTime.ms;

            var hours = Math.floor(ms / 3600000);
            ms = ms % 3600000;

            var minutes = Math.floor(ms / 60000);
            ms = ms % 60000;

            var seconds = Math.floor(ms / 1000);

            return (
                String(hours).padStart(2, "0") + ":" +
                String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0")
            );
        },

        formatStatus: function (sStatus) {

            switch (sStatus) {

                case "I":
                    return "Initiated";

                case "C":
                    return "Completed";

                case "R":
                    return "Reprocess";

                default:
                    return sStatus;
            }
        }
    };
});