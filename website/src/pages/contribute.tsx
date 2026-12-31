import type { FC } from 'react';
import React from 'react';
import styled from 'styled-components';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ContributeCard from '../components/ContributeCard';
import doc from '../../../config/docs';
import repoInfoList from '../../../config/repos-info.json';

const Page = styled.div`
  max-width: var(--ifm-container-width);
  margin: 0 auto;
  padding: 2rem var(--ifm-spacing-horizontal);
  width: 100%;
`;

const PageTitle = styled.h1`
  margin-top: 2rem;
  font-size: 3rem;
  font-weight: 800;
`;

const PageTitleSpecial = styled.span`
  color: rgb(232, 67, 62);
`;

const PageDesc = styled.div`
  margin: 1.25rem auto;
`;

const Contribute: FC = () => {
  const { i18n: { currentLocale } } = useDocusaurusContext();
  const zh = currentLocale === 'zh';
  const title = zh ? '首次贡献' : 'Good first issue';
  const description = zh
    ? '选择一个 Apache APISIX 仓库，查看标有 good first issue 的 GitHub 任务，完成你的首次贡献。'
    : 'Make your first contribution to Apache APISIX. Choose a repository to see GitHub tasks labeled “good first issue”.';
  const repoList = doc.map((item) => item.githubRepo);

  const repos = repoList.map((repoName) => (
    <ContributeCard
      key={repoName}
      repoName={repoName}
      {...repoInfoList[repoName]}
    />
  ));

  return (
    <Layout title={title}>
      <Head>
        <meta name="description" content={description} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta
          property="og:site_name"
          content="Apache APISIX® -- Cloud-Native API Gateway and AI Gateway"
        />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={`${title} | Apache APISIX`} />
        <meta name="twitter:description" content={description} />
      </Head>
      <Page>
        <PageTitle>
          {zh ? '' : 'Good '}
          <PageTitleSpecial>{zh ? '首次' : 'first'}</PageTitleSpecial>
          {zh ? '贡献' : ' issue'}
        </PageTitle>
        <PageDesc>{description}</PageDesc>
        {repos}
      </Page>
    </Layout>
  );
};

export default Contribute;
