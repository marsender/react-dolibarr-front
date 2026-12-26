/** @type {import('jest').Config} */
const config = {
	testEnvironment: 'jest-environment-jsdom',
	transform: {
		'\\.m?[jt]sx?$': 'babel-jest',
	},
	// he only ships ES modules, which Jest cannot require untransformed
	transformIgnorePatterns: ['/node_modules/(?!he/)'],
	// https://jestjs.io/docs/configuration#setupfilesafterenv-array
	setupFilesAfterEnv: ['<rootDir>/jest-setup.js'],
	// https://jestjs.io/docs/configuration#setupfiles-array
	setupFiles: ['<rootDir>/jest-env.js'],
}
module.exports = config
