const prod = process.env.NODE_ENV === 'production';
export default { output: 'export', basePath: prod ? '/Saving' : '', trailingSlash: true };
