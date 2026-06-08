import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, BookOpen, FileText, Video, Code, HelpCircle, ChevronRight, Star, Clock, Tag, Plus, Edit, Trash2 } from 'lucide-react'

const KnowledgeBase = ({ articles, categories, onArticleClick, onCategoryClick }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [expandedArticle, setExpandedArticle] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || article.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const articleTypes = {
    guide: { icon: BookOpen, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
    tutorial: { icon: Video, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
    documentation: { icon: FileText, color: 'text-green-400', bgColor: 'bg-green-500/20' },
    code: { icon: Code, color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' },
    faq: { icon: HelpCircle, color: 'text-orange-400', bgColor: 'bg-orange-500/20' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Knowledge Base</h1>
          <p className="text-gray-400">Find answers to your questions</p>
        </div>
        <button className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Article
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {/* Categories */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
            !selectedCategory
              ? 'bg-primary text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
              selectedCategory === category.id
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setViewMode('grid')}
          className={`p-2 rounded-lg transition-colors ${
            viewMode === 'grid' ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <div className="grid grid-cols-2 gap-1 w-5 h-5">
            <div className="bg-current rounded-sm" />
            <div className="bg-current rounded-sm" />
            <div className="bg-current rounded-sm" />
            <div className="bg-current rounded-sm" />
          </div>
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={`p-2 rounded-lg transition-colors ${
            viewMode === 'list' ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <div className="space-y-1 w-5">
            <div className="bg-current rounded-sm h-1" />
            <div className="bg-current rounded-sm h-1" />
            <div className="bg-current rounded-sm h-1" />
          </div>
        </button>
      </div>

      {/* Articles */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => {
            const type = articleTypes[article.type] || articleTypes.guide
            const TypeIcon = type.icon

            return (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => onArticleClick(article)}
                className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6 cursor-pointer hover:border-primary/50 transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg ${type.bgColor} flex items-center justify-center`}>
                    <TypeIcon className={`w-5 h-5 ${type.color}`} />
                  </div>
                  <div className="flex-1">
                    <span className={`text-xs font-medium ${type.color}`}>{article.type}</span>
                  </div>
                  {article.featured && (
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  )}
                </div>

                <h3 className="text-lg font-semibold text-white mb-2">{article.title}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{article.excerpt}</p>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    <span>{article.readTime} min read</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-3 h-3" />
                    <span>{article.category}</span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredArticles.map((article) => {
            const type = articleTypes[article.type] || articleTypes.guide
            const TypeIcon = type.icon

            return (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => onArticleClick(article)}
                className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-xl p-4 cursor-pointer hover:border-primary/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg ${type.bgColor} flex items-center justify-center flex-shrink-0`}>
                    <TypeIcon className={`w-5 h-5 ${type.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold mb-1">{article.title}</h3>
                    <p className="text-gray-400 text-sm line-clamp-1">{article.excerpt}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{article.readTime}m</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {filteredArticles.length === 0 && (
        <div className="text-center py-16">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No articles found</h3>
          <p className="text-gray-400">Try adjusting your search or category filter</p>
        </div>
      )}
    </div>
  )
}

export default KnowledgeBase
