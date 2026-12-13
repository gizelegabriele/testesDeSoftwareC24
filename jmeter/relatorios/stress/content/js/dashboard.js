/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 80.35794555897778, "KoPercent": 19.642054441022225};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6442270873220678, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.511373901617804, 500, 1500, "02 Painel inicial"], "isController": false}, {"data": [0.7138409760201935, 500, 1500, "04 Médicos ativos"], "isController": false}, {"data": [0.6775453519659752, 500, 1500, "06 Agenda do dia (RNF03)"], "isController": false}, {"data": [0.6502914951989026, 500, 1500, "05 Horários livres (RNF03)"], "isController": false}, {"data": [0.1125, 500, 1500, "01 Login"], "isController": false}, {"data": [0.7075636545182227, 500, 1500, "03 Notificações não lidas"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 60065, 11798, 19.642054441022225, 2327.550686756023, 1, 30044, 270.0, 16118.00000000003, 30030.0, 30031.0, 66.95776638745767, 104.2221739964835, 26.952874833274436], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02 Painel inicial", 12177, 2417, 19.848895458651555, 2878.8492239467955, 1, 30041, 528.0, 2646.8000000000065, 30026.0, 30031.0, 13.611472223184775, 48.095015142022305, 5.264700088893186], "isController": false}, {"data": ["04 Médicos ativos", 11885, 2285, 19.225915018931428, 1726.6679848548577, 6, 30044, 237.0, 790.0, 14698.099999999964, 30031.0, 13.363196733016034, 17.315808534891605, 5.229823828710465], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 11521, 2111, 18.323062234181062, 1785.0722159534687, 3, 30035, 268.0, 1023.8000000000011, 15623.499999999984, 30031.0, 13.020241780273107, 25.214114837436277, 5.345051619802951], "isController": false}, {"data": ["05 Horários livres (RNF03)", 11664, 2297, 19.69307270233196, 1812.5718449931462, 5, 30036, 302.0, 1120.5, 14922.0, 30031.0, 13.143097957997075, 7.829605706004877, 5.777733080050188], "isController": false}, {"data": ["01 Login", 800, 346, 43.25, 19215.011249999985, 194, 30038, 23782.0, 30031.0, 30031.0, 30031.0, 1.2295000084528125, 2.0693241572930097, 0.1888255066692691], "isController": false}, {"data": ["03 Notificações não lidas", 12018, 2342, 19.487435513396573, 2258.9009818605446, 5, 30034, 242.0, 986.2000000000007, 23004.099999999984, 30031.0, 13.477732807143266, 5.002631537353663, 5.424669307079342], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["401/Unauthorized", 9070, 76.87743685370401, 15.100307999667027], "isController": false}, {"data": ["404/Not Found", 127, 1.076453636209527, 0.21143760925663865], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 2601, 22.046109510086456, 4.33030883209856], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 60065, 11798, "401/Unauthorized", 9070, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 2601, "404/Not Found", 127, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02 Painel inicial", 12177, 2417, "401/Unauthorized", 1736, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 681, "", "", "", "", "", ""], "isController": false}, {"data": ["04 Médicos ativos", 11885, 2285, "401/Unauthorized", 1910, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 375, "", "", "", "", "", ""], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 11521, 2111, "401/Unauthorized", 1747, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 364, "", "", "", "", "", ""], "isController": false}, {"data": ["05 Horários livres (RNF03)", 11664, 2297, "401/Unauthorized", 1799, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 371, "404/Not Found", 127, "", "", "", ""], "isController": false}, {"data": ["01 Login", 800, 346, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 346, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03 Notificações não lidas", 12018, 2342, "401/Unauthorized", 1878, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 464, "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
