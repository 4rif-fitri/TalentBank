export const api = {

    request: function (url, method = 'GET', data = null, customOptions = {}) {
        let ajaxOptions = {
            url: url,
            type: method,
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content")
            },
            dataType: 'json'
        };

        if (data instanceof FormData) {
            ajaxOptions.data = data;
            ajaxOptions.processData = false;
            ajaxOptions.contentType = false;
        } else if (data) {
            ajaxOptions.data = data;
        }

        $.extend(ajaxOptions, customOptions);

        return $.ajax(ajaxOptions);
    },

    get: function (url, data = null) {
        return this.request(url, 'GET', data);
    },

    post: function (url, data) {
        return this.request(url, 'POST', data);
    },

    put: function (url, data) {
        if (data instanceof FormData && !data.has('_method')) {
            data.append('_method', 'PUT');
            return this.request(url, 'POST', data);
        }
        return this.request(url, 'PUT', data);
    },
    delete: function (url) {
        return this.request(url, 'DELETE');
    }

};
