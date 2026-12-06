module.exports = function () {
  return {
    name: 'schema-org',
    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: 'script',
            attributes: {
              type: 'application/ld+json',
            },
            innerHTML: JSON.stringify([
              {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: 'Apache APISIX',
                url: 'https://apisix.apache.org',
              },
              {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: 'Apache APISIX',
                url: 'https://apisix.apache.org',
                logo: 'https://apisix.apache.org/img/logo2.svg',
                sameAs: [
                  'https://github.com/apache/apisix',
                  'https://www.wikidata.org/wiki/Q89693754',
                  'https://projects.apache.org/project.html?apisix',
                  'https://twitter.com/ApacheAPISIX',
                  'https://www.youtube.com/channel/UCgPD18cMhOg5rmPVnQhAC8g',
                ],
                parentOrganization: {
                  '@type': 'Organization',
                  name: 'The Apache Software Foundation',
                  url: 'https://www.apache.org/',
                },
              },
            ]).replace(/</g, '\\u003c'),
          },
        ],
      };
    },
  };
};
